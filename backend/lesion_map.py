"""Lesion-style highlight map (morphological micro-aneurysm proxy) for explainability."""
import base64

import cv2
import numpy as np


def generate_lesion_map(original_image_bytes: bytes) -> str:
    nparr = np.frombuffer(original_image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        return ""
    img = cv2.resize(img, (224, 224))
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    blackhat = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, kernel)
    _, thresh = cv2.threshold(blackhat, 20, 255, cv2.THRESH_BINARY)

    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    overlay = img.copy()
    for c in contours:
        area = cv2.contourArea(c)
        if 5 < area < 500:
            x, y, w, h = cv2.boundingRect(c)
            cv2.rectangle(overlay, (x, y), (x + w, y + h), (0, 165, 255), 1)

    out = cv2.addWeighted(img, 0.65, overlay, 0.35, 0)
    _, buffer = cv2.imencode(".png", out)
    b64 = base64.b64encode(buffer).decode("utf-8")
    return f"data:image/png;base64,{b64}"
