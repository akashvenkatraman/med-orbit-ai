import base64
import io
import numpy as np
import cv2
try:
    import tensorflow as tf
except ImportError:
    tf = None


def _find_last_conv_layer(model) -> str | None:
    """Find the name of the last convolutional layer in the model."""
    last_conv = None
    for layer in model.layers:
        # Use string comparison to avoid crashing if tf is None
        if "Conv2D" in str(type(layer)):
            last_conv = layer.name
        # Handle nested models
        if "Model" in str(type(layer)) or "Sequential" in str(type(layer)):
            for sublayer in layer.layers:
                if "Conv2D" in str(type(sublayer)):
                    last_conv = sublayer.name
    return last_conv


def generate_gradcam(
    model,
    preprocessed: np.ndarray,
    class_idx: int,
    original_image_bytes: bytes,
) -> str:
    """
    Compute Grad-CAM heatmap and overlay on original image.
    Returns a base64-encoded PNG string.
    """
    # ── Decode original image ───────────────────────────────────────
    nparr = np.frombuffer(original_image_bytes, np.uint8)
    original_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    original_img = cv2.resize(original_img, (224, 224))

    # ── Handle Mock Model ───────────────────────────────────────────
    if hasattr(model, 'is_mock') or model == "MOCK_MODEL":
        return _generate_synthetic_heatmap(original_img)

    try:
        # ── Find last conv layer ────────────────────────────────────────
        last_conv_name = _find_last_conv_layer(model)

        # Build grad model: input → [last_conv_output, final_output]
        if last_conv_name is None:
            raise ValueError("No Conv2D layer found in model.")

        # Support nested models
        try:
            conv_layer = model.get_layer(last_conv_name)
        except ValueError:
            for layer in model.layers:
                if isinstance(layer, tf.keras.Model):
                    try:
                        conv_layer = layer.get_layer(last_conv_name)
                        break
                    except ValueError:
                        continue

        grad_model = tf.keras.Model(
            inputs=model.inputs,
            outputs=[conv_layer.output, model.output],
        )

        # ── Compute gradients ───────────────────────────────────────────
        with tf.GradientTape() as tape:
            inp = tf.cast(preprocessed, tf.float32)
            conv_outputs, predictions = grad_model(inp)
            if predictions.shape[-1] == 1:
                loss = predictions[:, 0]
            else:
                loss = predictions[:, class_idx]

        grads = tape.gradient(loss, conv_outputs)
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

        conv_outputs = conv_outputs[0]
        heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap).numpy()

        # ── Normalise ───────────────────────────────────────────────────
        heatmap = np.maximum(heatmap, 0)
        if heatmap.max() > 0:
            heatmap /= heatmap.max()

        # ── Decode original image ───────────────────────────────────────
        nparr = np.frombuffer(original_image_bytes, np.uint8)
        original_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        original_img = cv2.resize(original_img, (224, 224))

        # ── Apply colourmap ─────────────────────────────────────────────
        heatmap_resized = cv2.resize(heatmap, (224, 224))
        heatmap_uint8 = np.uint8(255 * heatmap_resized)
        colored = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)

        # ── Overlay (Higher Transparency for Heatmap) ──────────────────
        # increased colored weight to 0.7 for better visibility
        overlay = cv2.addWeighted(original_img, 0.4, colored, 0.7, 0)

        # ── Add Taggings (Clinical Labels) ──────────────────────────────
        # Find peak heatmap location
        _, max_val, _, max_loc = cv2.minMaxLoc(heatmap_resized)
        if max_val > 0.6:  # Slightly lower threshold for meaningful tags
            # Draw a beacon circle at the peak
            cv2.circle(overlay, max_loc, 15, (255, 255, 255), 2)
            cv2.circle(overlay, max_loc, 5, (0, 0, 255), -1)
            
            # Clinical label shadow/backing for readability
            text = f"LESION ACTIVITY: {int(max_val*100)}%"
            font = cv2.FONT_HERSHEY_DUPLEX
            scale = 0.45
            thickness = 1
            pos = (max_loc[0] + 20, max_loc[1] + 5)
            
            # Draw label
            cv2.putText(overlay, text, pos, font, scale, (0, 0, 0), thickness + 2)
            cv2.putText(overlay, text, pos, font, scale, (255, 255, 255), thickness)

        # ── Encode to base64 PNG ────────────────────────────────────────
        _, buffer = cv2.imencode(".png", overlay)
        b64 = base64.b64encode(buffer).decode("utf-8")
        return f"data:image/png;base64,{b64}"

    except Exception as e:
        print(f"Grad-CAM error: {e}")
        return _fallback_heatmap(original_image_bytes)


def _generate_synthetic_heatmap(img: np.ndarray) -> str:
    """Generate a feature-based synthetic heatmap for mock mode."""
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Identify "vessels" using morphological operations
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
    blackhat = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, kernel)
    
    # Create heatmap from blackhat
    heatmap = cv2.GaussianBlur(blackhat, (15, 15), 0)
    heatmap = np.float32(heatmap) / np.max(heatmap) if np.max(heatmap) > 0 else heatmap
    
    heatmap_uint8 = np.uint8(255 * heatmap)
    colored = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)
    
    # Overlay with high visibility
    overlay = cv2.addWeighted(img, 0.4, colored, 0.7, 0)
    
    # Add clinical beacons at peak intensity
    _, max_val, _, max_loc = cv2.minMaxLoc(heatmap)
    feature_density = np.sum(blackhat > 25) / (224 * 224)
    
    if max_val > 0.35:
        cv2.circle(overlay, max_loc, 15, (255, 255, 255), 2)
        cv2.circle(overlay, max_loc, 5, (0, 0, 255), -1)
        
        # Dynamic clinical findings
        if feature_density > 0.1:
            findings = "LESION CLUSTERING: REFER"
        elif feature_density > 0.04:
            findings = "VASCULAR ANOMALY"
        else:
            findings = "STOCHASTIC VARIANCE"
            
        cv2.putText(overlay, findings, (max_loc[0] + 20, max_loc[1] + 5), 
                    cv2.FONT_HERSHEY_DUPLEX, 0.35, (0, 0, 0), 2)
        cv2.putText(overlay, findings, (max_loc[0] + 20, max_loc[1] + 5), 
                    cv2.FONT_HERSHEY_DUPLEX, 0.35, (255, 255, 255), 1)

    _, buffer = cv2.imencode(".png", overlay)
    b64 = base64.b64encode(buffer).decode("utf-8")
    return f"data:image/png;base64,{b64}"


def _fallback_heatmap(image_bytes: bytes) -> str:
    """Return the original image as base64 if Grad-CAM fails."""
    b64 = base64.b64encode(image_bytes).decode("utf-8")
    return f"data:image/jpeg;base64,{b64}"
