import os
import uuid
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from model import get_model, preprocess_image, predict, get_triage
from gradcam import generate_gradcam
from supabase_client import (
    save_patient_result,
    get_all_patients,
    get_patient_by_id,
    get_patient_history,
    get_doctors,
    upload_image_to_storage,
    save_appointment,
    get_appointments,
)
from ai_engine import call_ai

load_dotenv()

app = FastAPI(
    title="DR Screening API",
    description="AI-powered Diabetic Retinopathy Screening Assistant",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Pre-load model at startup ──────────────────────────────────────────────
@app.on_event("startup")
async def startup_event():
    get_model()


# ── Health check ───────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {"status": "ok", "message": "DR Screening API is running"}


# ── POST /predict ──────────────────────────────────────────────────────────
@app.post("/predict")
async def predict_endpoint(
    file: UploadFile = File(...),
    patient_name: str = Form(default="Anonymous"),
    age: int = Form(default=0),
    mode: str = Form(default="standard"),
):
    if file.content_type not in ("image/jpeg", "image/png", "image/jpg", "image/webp"):
        raise HTTPException(status_code=400, detail="Only image files are supported.")

    image_bytes = await file.read()

    # ── Preprocess & Predict ───────────────────────────────────────────
    preprocessed = preprocess_image(image_bytes)
    result = predict(preprocessed)
    class_idx = result["class"]
    severity = result["severity"]
    probability = result["probability"]
    triage = get_triage(class_idx, mode)

    # ── Grad-CAM ───────────────────────────────────────────────────────
    model = get_model()
    heatmap_b64 = generate_gradcam(model, preprocessed, class_idx, image_bytes)

    # ── Upload image to Supabase Storage ───────────────────────────────
    filename = f"{uuid.uuid4().hex}.jpg"
    image_url = upload_image_to_storage(image_bytes, filename)
    
    # ── Original Image Base64 fallback for UI ──────────────────────────
    import base64
    image_b64 = f"data:image/jpeg;base64,{base64.b64encode(image_bytes).decode('utf-8')}"

    # ── Save to Supabase DB ────────────────────────────────────────────
    saved = save_patient_result(
        patient_name=patient_name,
        age=age,
        severity=severity,
        probability=probability,
        triage=triage,
        mode=mode,
        image_url=image_url,
    )

    patient_id = saved.get("id") if saved else -1

    # ── AI Diagnostic Uplink ───────────────────────────────────────────
    ai_prompt = f"""
    Retinal screening complete. 
    Model Assessment: {severity} (Level {class_idx})
    Probability: {probability*100:.2f}%
    Patient: {patient_name}, Age: {age}
    Triage Mode: {mode} -> Recommended: {triage}
    """
    ai_insights = await call_ai(ai_prompt, role="doctor", context={
        "severity": severity,
        "class": class_idx,
        "probability": probability,
        "patient_name": patient_name,
        "triage_recommendation": triage
    })

    return JSONResponse(
        content={
            "severity": severity,
            "class": class_idx,
            "probability": round(probability * 100, 2),
            "triage": triage,
            "mode": mode,
            "heatmap_b64": heatmap_b64,
            "image_url": image_url,
            "image_b64": image_b64,
            "patient_id": patient_id,
            "patient_name": patient_name,
            "age": age,
            # AI Insights for AIResponseCard
            "classification": ai_insights.get("classification", severity),
            "confidence": ai_insights.get("confidence", round(probability * 100)),
            "reasoning_chain": ai_insights.get("reasoning_chain", ["Neural model detected anomalies consistent with " + severity]),
            "urgency": ai_insights.get("urgency", "Urgent" if class_idx > 2 else "Routine"),
            "urgency_color": ai_insights.get("urgency_color", "red" if class_idx > 2 else "green"),
            "next_steps": ai_insights.get("next_steps", ["Consult attending specialist", "Review retinal topography"]),
            "full_response": ai_insights.get("full_response", "Diagnostic complete.")
        }
    )


# ── GET /patients ──────────────────────────────────────────────────────────
@app.get("/patients")
async def patients_endpoint():
    data = get_all_patients()
    return {"patients": data}


# ── GET /patient/{id} ──────────────────────────────────────────────────────
@app.get("/patient/{patient_id}")
async def patient_endpoint(patient_id: int):
    patient = get_patient_by_id(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    history = get_patient_history(patient_id)
    return {"patient": patient, "history": history}


# ── GET /doctors ───────────────────────────────────────────────────────────
@app.get("/doctors")
async def doctors_endpoint():
    data = get_doctors()
    return {"doctors": data}


# ── Dual-mode comparison ───────────────────────────────────────────────────
@app.post("/compare")
async def compare_endpoint(
    file: UploadFile = File(...),
    patient_name: str = Form(default="Anonymous"),
    age: int = Form(default=0),
):
    """Run the same image through both modes and return a comparison."""
    image_bytes = await file.read()
    preprocessed = preprocess_image(image_bytes)
    result = predict(preprocessed)
    class_idx = result["class"]

    standard_triage = get_triage(class_idx, "standard")
    high_sens_triage = get_triage(class_idx, "high_sensitivity")

    return {
        "severity": result["severity"],
        "class": class_idx,
        "probability": round(result["probability"] * 100, 2),
        "standard": {"mode": "standard", "triage": standard_triage},
        "high_sensitivity": {"mode": "high_sensitivity", "triage": high_sens_triage},
    }

# ── AI SYMPTOM CHECK (Patient) ──────────────────────────────────────────
@app.post("/ai/symptom-check")
async def ai_symptom_check(data: dict):
    prompt = f"""
    Patient presents with: {data.get('symptoms')}.
    Severity: {data.get('severity')}/10. Duration: {data.get('duration')}.
    Affected area: {data.get('area')}.
    Medical history: {data.get('history', 'None provided')}.
    """
    result = await call_ai(prompt, role="patient", context=data)
    return result

# ── AI TRIAGE (Clinic) ───────────────────────────────────────────────────
@app.post("/ai/triage")
async def ai_triage(data: dict):
    prompt = f"""
    Clinic pre-screening for queued patient.
    Chief complaint: {data.get('complaint')}.
    Reported symptoms: {data.get('symptoms')}.
    Known history: {data.get('history', 'Unknown')}.
    """
    result = await call_ai(prompt, role="clinic", context=data)
    return result

# ── AI DIFFERENTIAL (Doctor) ─────────────────────────────────────────────
@app.post("/ai/differential")
async def ai_differential(data: dict):
    prompt = f"""
    Doctor consultation. Patient profile:
    Symptoms: {data.get('symptoms')}
    Duration: {data.get('duration')}
    History: {data.get('history')}
    Current medications: {data.get('medications')}
    """
    result = await call_ai(prompt, role="doctor", context=data)
    return result

# ── AI SAFETY CHECK (Doctor) ─────────────────────────────────────────────
@app.post("/ai/safety-check")
async def ai_safety_check(data: dict):
    prompt = f"""
    Prescription safety check:
    Prescribing: {data.get('drug')} {data.get('dose')}
    Patient allergies: {data.get('allergies', 'None')}
    Current medications: {data.get('current_meds', 'None')}
    """
    result = await call_ai(prompt, role="doctor", context=data)
    return result

# ── APPOINTMENTS ──────────────────────────────────────────────────────────
@app.post("/appointments")
async def book_appointment(data: dict):
    return save_appointment(data)

@app.get("/appointments")
async def list_appointments():
    return {"appointments": get_appointments()}

# ── PRESCRIPTIONS ─────────────────────────────────────────────────────────
@app.post("/prescriptions")
async def add_prescription(data: dict):
    from supabase_client import save_prescription
    return save_prescription(data)

@app.get("/prescriptions")
async def list_prescriptions(patient_id: int = None):
    from supabase_client import get_prescriptions
    return get_prescriptions(patient_id)
