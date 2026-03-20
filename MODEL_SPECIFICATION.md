# LensGuard AI: Model Specification & Diagnostic Logic

This document outlines the technical architecture, classification algorithms, and severity scoring mechanisms used in the LensGuard Diabetic Retinopathy (DR) Screening system.

---

## 1. Neural Core Architecture
The primary diagnostic engine utilizes a **Deep Convolutional Neural Network (CNN)** optimized for high-resolution retinal topography analysis.

- **Input Layer**: 224x224x3 spectral imaging data.
- **Base Architecture**: Transfer-learned feature extraction (optimized for ophthalmic patterns).
- **Output Layer**: 5-way Softmax classification matching the International Clinical Diabetic Retinopathy (ICDR) disease severity scale.

---

## 2. Classification & Severity Scoring
The model maps features into five distinct clinical stages:

| Index | Clinical Grade | Description | Triage Action |
| :--- | :--- | :--- | :--- |
| **0** | **No DR** | No clinical signs of retinopathy detected. | ✅ Monitor |
| **1** | **Mild** | Microaneurysms only. | ✅ Monitor |
| **2** | **Moderate** | More than just microaneurysms but less than severe. | 🩺 Referral |
| **3** | **Severe** | Significant hemorrhages or venous beading. | 🩺 Referral |
| **4** | **Proliferative** | Neovascularization or vitreous hemorrhage. | 🩺 Referral |

### Probability Coefficient
The **Severity Score** is calculated as the maximum softmax probability for the predicted class. 
- *Confidence Mapping*: Confidence $\ge$ 85% is considered "High Precision"; < 70% triggers a "Manual Review Recommendation."

---

## 3. Visualization Algorithms (Grad-CAM)
To ensure explainability, the system utilizes **Gradient-weighted Class Activation Mapping (Grad-CAM)**.

### Real-time Saliency Map
1. **Feature Extraction**: Captures the activations of the final convolutional layer.
2. **Gradient Calculation**: Computes the gradient of the predicted class score with respect to the feature map.
3. **Global Average Pooling**: Weights the feature maps based on their importance to the classification.
4. **ReLU Activation**: Focuses strictly on positive influences (features present) for the heatmap projection.

---

## 4. Feature-Based Simulation (Mock Mode)
In environments where the full Neural Core is offline, the system utilizes a **Morphological Feature Engine** to maintain diagnostic continuity.

### Black Hat Transform
The system applies a morphological **Black Hat Transform** ($H = B(I) - I$) to identify:
- **Vascular Anomalies**: Small dark features against the retinal backdrop.
- **Lesion Clusters**: High-frequency contrast variances indicating hemorrhages or exudates.

### Feature Density Mapping
A **Density Score ($\rho$)** is calculated by measuring the ratio of outlier pixels ($p > \text{threshold}$) to total imaging area.
- $\rho < 0.02 \rightarrow$ **No DR**
- $0.02 \le \rho < 0.05 \rightarrow$ **Mild**
- $0.05 \le \rho < 0.12 \rightarrow$ **Moderate**
- $\rho \ge 0.12 \rightarrow$ **Severe / Proliferative**

---

## 5. Triage Logic (Clinical Protocol)
The **Referral Pipeline** is governed by a strict threshold-based logic:
- **Class $\le 1$**: Routed to **Medical Journal** for annual monitoring.
- **Class $\ge 2$**: Routed to **Specialist Network** for immediate clinical consultation.
