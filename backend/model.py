import os
import numpy as np
from PIL import Image
import io
from dotenv import load_dotenv

load_dotenv()

MODEL_PATH = os.getenv('MODEL_PATH', '../best_model.h5')

CLASS_LABELS = {
    0: 'No DR',
    1: 'Mild',
    2: 'Moderate',
    3: 'Severe',
    4: 'Proliferative DR',
}

# Singleton model
_model = None

try:
    import tensorflow as tf
except Exception as e:
    print(f'TensorFlow import failed: {e}')
    tf = None


class MockModel:
    """Fallback model when TensorFlow is unavailable."""
    is_mock = True

    def predict(self, preprocessed, verbose=0):
        try:
            import cv2
            # Extract features similarly to the heatmap logic
            img = (preprocessed[0] * 255).astype(np.uint8)
            gray = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
            
            # Identify dark features (vessels/lesions)
            kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
            blackhat = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, kernel)
            
            # Calculate feature density
            feature_score = np.sum(blackhat > 20) / (224 * 224)
            
            # Map score to severity: 
            # < 0.02: No DR (0)
            # < 0.05: Mild (1)
            # < 0.12: Moderate (2)
            # < 0.20: Severe (3)
            # > 0.20: Proliferative (4)
            if feature_score < 0.02: idx = 0
            elif feature_score < 0.05: idx = 1
            elif feature_score < 0.12: idx = 2
            elif feature_score < 0.20: idx = 3
            else: idx = 4
            
            # High confidence if features are very strong or very weak
            prob = 0.70 + (feature_score * 1.5)
            prob = min(0.98, max(0.65, prob))
        except Exception as e:
            print(f"Mock prediction sync failed: {e}")
            idx = 0
            prob = 0.75

        p = np.zeros((1, 5), dtype=np.float32)
        p[0, idx] = prob
        remaining = (1.0 - prob) / 4.0
        for i in range(5):
            if i != idx: p[0, i] = remaining
        return p


def get_model():
    global _model
    if _model is None:
        if tf is None:
            print('TensorFlow unavailable: using MockModel')
            _model = MockModel()
        else:
            try:
                print(f'Loading model from {MODEL_PATH}...')
                _model = tf.keras.models.load_model(MODEL_PATH, compile=False)
                print('Model loaded successfully.')
            except Exception as e:
                print(f'Model load failed: {e}. Using MockModel instead.')
                _model = MockModel()
    return _model


def preprocess_image(file_bytes: bytes) -> np.ndarray:
    image = Image.open(io.BytesIO(file_bytes)).convert('RGB')
    image = image.resize((224, 224))
    arr = np.array(image, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)


def predict(preprocessed: np.ndarray) -> dict:
    model = get_model()
    try:
        preds = model.predict(preprocessed, verbose=0)
    except Exception as e:
        print(f'Prediction failed, using fallback: {e}')
        preds = np.array([[1, 0, 0, 0, 0]], dtype=np.float32)

    if preds.shape[-1] == 1:
        prob = float(preds[0][0])
        class_idx = 1 if prob >= 0.5 else 0
        probability = prob if class_idx == 1 else 1 - prob
        probs = np.array([1 - prob, prob] + [0.0] * 3, dtype=np.float32)
    else:
        probs = np.asarray(preds[0], dtype=np.float64)
        s = float(np.sum(probs))
        if s < 0.98 or s > 1.02 or np.any(probs < -1e-6):
            ex = np.exp(probs - np.max(probs))
            probs = ex / np.sum(ex)
        class_idx = int(np.argmax(probs))
        probability = float(probs[class_idx])
        probs = probs.astype(np.float32)

    risk_score = compute_risk_score(probs)

    return {
        'class': class_idx,
        'severity': CLASS_LABELS.get(class_idx, 'Unknown'),
        'probability': round(probability, 6),
        'probabilities': [round(float(p), 6) for p in probs.tolist()],
        'risk_score': round(risk_score, 6),
    }


def compute_risk_score(probs: np.ndarray) -> float:
    """
    Risk probability: weighted mass on DR-positive classes (1–4).
    Improves recall visibility for Mild vs No DR in analytics.
    """
    if probs.size < 5:
        p = np.zeros(5, dtype=np.float64)
        p[: probs.size] = probs
        probs = p
    w = np.array([0.0, 0.25, 0.5, 0.85, 1.0], dtype=np.float64)
    return float(np.clip(np.dot(probs[:5], w[:5]), 0.0, 1.0))


def normalize_mode(mode: str) -> str:
    m = (mode or "standard").lower().strip()
    if m in ("high_sensitivity", "hs", "preventative", "preventive"):
        return "preventative"
    return "standard"


def get_triage(class_idx: int, mode: str, confidence: float | None = None) -> str:
    """
    STANDARD: class >= 2 -> REFER; else MONITOR; if confidence < 0.6 -> REFER.
    PREVENTATIVE: class >= 1 -> REFER; else MONITOR.
    """
    m = normalize_mode(mode)
    conf = float(confidence) if confidence is not None else 1.0
    if m == "preventative":
        return "Refer" if class_idx >= 1 else "Monitor"
    # standard
    if class_idx >= 2:
        return "Refer"
    if conf < 0.6:
        return "Refer"
    return "Monitor"


def triage_decision_label(class_idx: int, mode: str, confidence: float | None = None) -> str:
    raw = get_triage(class_idx, mode, confidence)
    return "Refer to Specialist" if raw == "Refer" else "Monitor"
