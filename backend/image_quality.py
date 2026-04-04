"""
Heuristic image quality assessment for fundus photos (blur, brightness, noise).
Returns score in [0,1] and structured flags for UI.
"""
from __future__ import annotations

import io
from typing import Any

import cv2
import numpy as np
from PIL import Image


def assess_quality(image_bytes: bytes) -> dict[str, Any]:
    nparr = np.frombuffer(image_bytes, np.uint8)
    bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if bgr is None:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        bgr = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)

    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    gray = cv2.resize(gray, (224, 224))

    # Blur: variance of Laplacian (higher = sharper)
    lap_var = cv2.Laplacian(gray, cv2.CV_64F).var()
    blur_ok = lap_var > 50.0
    blur_score = min(1.0, lap_var / 200.0)

    # Brightness: mean intensity
    mean_int = float(np.mean(gray)) / 255.0
    low_light = mean_int < 0.15
    over_exposed = mean_int > 0.92

    # Noise estimate: std of high-frequency residual
    blur_g = cv2.GaussianBlur(gray, (5, 5), 0)
    residual = np.abs(gray.astype(np.float32) - blur_g.astype(np.float32))
    noise_level = float(np.mean(residual)) / 255.0
    noisy = noise_level > 0.08

    flags = {
        "blur_risk": not blur_ok,
        "low_light": low_light,
        "over_exposed": over_exposed,
        "noisy": noisy,
        "laplacian_variance": round(lap_var, 2),
        "mean_intensity": round(mean_int, 4),
        "noise_level": round(noise_level, 4),
    }

    # Aggregate quality score
    penalties = 0
    if not blur_ok:
        penalties += 0.25
    if low_light or over_exposed:
        penalties += 0.2
    if noisy:
        penalties += 0.15
    quality_score = max(0.0, min(1.0, blur_score * 0.5 + (1.0 - min(1.0, penalties * 2)) * 0.5))

    return {"quality_score": round(quality_score, 4), "quality_flags": flags, "acceptable": quality_score >= 0.35}
