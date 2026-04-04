import uuid
import httpx
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from ai_engine import call_ai, call_chat, call_dr_recommendation
from auth import create_access_token, decode_token, hash_password, verify_password
from db_mysql import (
    ack_alert,
    add_alert,
    add_queue_entry,
    clinic_info,
    create_image_record,
    create_patient,
    create_report,
    create_user,
    get_report_full,
    get_user_by_email,
    get_user_by_id,
    list_alerts,
    list_queue_sorted,
    make_batch_id,
    mysql_enabled,
    queue_summary_for_chatbot,
    get_dashboard_stats,
    get_severity_distribution,
    get_scan_history,
    update_user_profile,
    update_user_password,
    get_confidence_distribution,
    add_alert_reply,
    list_recent_logs,
    get_triage_buckets,
    get_doctor_performance,
)
from gradcam import generate_gradcam
from image_quality import assess_quality
from lesion_map import generate_lesion_map
from model import (
    get_model,
    normalize_mode,
    predict,
    preprocess_image,
    triage_decision_label,
)
from model import get_triage as triage_short
from supabase_client import (
    get_all_patients,
    get_appointments,
    get_doctors,
    get_patient_by_id,
    get_patient_history,
    save_appointment,
    save_patient_result,
    upload_image_to_storage,
    supabase_register,
    supabase_login
)
from ws_manager import queue_hub

load_dotenv()

# Default on: JWT optional so local dev works; set DISABLE_AUTH=0 to require Bearer tokens.
DISABLE_AUTH = os.getenv("DISABLE_AUTH", "1") == "1"

app = FastAPI(
    title="DR Screening API",
    description="AI-powered Diabetic Retinopathy Screening — first-line triage (non-diagnostic)",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)


async def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)):
    if DISABLE_AUTH:
        return {"sub": "dev@local", "uid": 0, "role": "doctor"}
    if credentials is None or not credentials.credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = credentials.credentials
    
    # 1. Try local JWT
    payload = decode_token(token)
    if payload:
        return payload
        
    # 2. Try Supabase Auth Verification
    if SUPABASE_ENABLED and _client:
        try:
            res = _client.auth.get_user(token)
            if res.user:
                return {
                    "sub": res.user.email,
                    "uid": 0, # UID matches 0 for direct SB users unless synced
                    "role": res.user.user_metadata.get("role", "patient")
                }
        except:
            pass

    raise HTTPException(status_code=401, detail="Invalid or expired session")


@app.on_event("startup")
async def startup_event():
    get_model()


@app.get("/")
async def root():
    return {
        "status": "ok",
        "message": "DR Screening API is running",
        "screening_notice": "Screening Support – Non-Diagnostic",
        "db": "mysql" if mysql_enabled() else "memory",
    }


@app.post("/register")
async def register(
    email: str = Form(...),
    password: str = Form(...),
    full_name: str = Form(...),
    role: str = Form("patient"),
):
    if role not in ("patient", "clinic", "doctor", "admin"):
        role = "patient"
    
    # 1. Supabase Register (Authentication Dashboard)
    sb_user = supabase_register(email.lower(), password, full_name, role)
    if not sb_user:
        # Fallback to local if Supabase fails or already exists
        if get_user_by_email(email):
            raise HTTPException(status_code=400, detail="Email already registered")
    
    # 2. Local Sync (for queue/reports)
    h = hash_password(password)
    user = create_user(email, h, full_name, role)
    
    # 3. Generating local token for compatibility
    token = create_access_token(user["email"], user["id"], user["role"])
    return {"access_token": token, "token_type": "bearer", "user": user}


@app.post("/login")
async def login(email: str = Form(...), password: str = Form(...)):
    # 1. Official Supabase Identity Logic
    sb_auth = supabase_login(email.lower(), password)
    
    # 2. Local Fallback
    u = get_user_by_email(email)
    if not u and not sb_auth:
        raise HTTPException(status_code=401, detail="Invalid clinical credentials")
        
    if sb_auth:
        # Return Supabase session if available
        return {
            "access_token": sb_auth["session"].access_token,
            "token_type": "bearer",
            "user": {
                "id": u["id"] if u else 0,
                "email": sb_auth["user"].email,
                "full_name": sb_auth["user"].user_metadata.get("full_name"),
                "role": sb_auth["user"].user_metadata.get("role"),
            },
        }

    # 3. Old school Verify
    if not u or not verify_password(password, u.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(u["email"], u["id"], u["role"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": u["id"],
            "email": u["email"],
            "full_name": u.get("full_name"),
            "role": u.get("role"),
        },
    }
    
async def trigger_n8n_automation(data: dict):
    webhook_url = os.getenv("N8N_WEBHOOK_URL")
    if not webhook_url:
        return
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            await client.post(webhook_url, json=data)
            print(f"[Automation] n8n webhook triggered for {data.get('patient_name')}")
    except Exception as e:
        print(f"[Automation] n8n trigger failed: {e}")

async def build_analysis_response(
    image_bytes: bytes,
    patient_name: str,
    age: int,
    mode: str,
    eye_side: str = "unknown",
    batch_id: Optional[str] = None,
    persist: bool = True,
) -> dict:
    mode_n = normalize_mode(mode)
    quality = assess_quality(image_bytes)
    preprocessed = preprocess_image(image_bytes)
    result = predict(preprocessed)
    class_idx = result["class"]
    severity = result["severity"]
    confidence = float(result["probability"])
    risk_score = float(result.get("risk_score", 0))
    probs = result.get("probabilities", [])
    triage = triage_decision_label(class_idx, mode_n, confidence)

    model = get_model()
    heatmap_b64 = generate_gradcam(model, preprocessed, class_idx, image_bytes)
    lesion_b64 = generate_lesion_map(image_bytes)

    filename = f"{uuid.uuid4().hex}.jpg"
    image_url = upload_image_to_storage(image_bytes, filename)
    image_b64 = f"data:image/jpeg;base64,{base64.b64encode(image_bytes).decode('utf-8')}"

    saved = save_patient_result(
        patient_name=patient_name,
        age=age,
        severity=severity,
        probability=confidence,
        triage=triage,
        mode=mode_n,
        image_url=image_url,
    )
    patient_legacy_id = saved.get("id") if saved else -1

    rec = await call_dr_recommendation(severity, risk_score, class_idx, triage)

    report_id = None
    queue_id = None
    if persist:
        p = create_patient(patient_name, age if age else None, None)
        pid = p["id"]
        img_row = create_image_record(
            pid,
            eye_side if eye_side in ("left", "right", "unknown") else "unknown",
            image_url or image_b64[:80],
            float(quality["quality_score"]),
            quality["quality_flags"],
            batch_id,
        )
        triage_code = triage_short(class_idx, mode_n, confidence)
        rep = create_report(
            img_row["id"],
            class_idx,
            severity,
            confidence,
            risk_score,
            triage_code,
            mode_n,
            heatmap_b64,
            lesion_b64,
            rec,
        )
        report_id = rep["id"]
        qe = add_queue_entry(
            report_id,
            patient_name,
            class_idx,
            risk_score,
            confidence,
            severity_label=severity,
            triage_decision=triage,
        )
        queue_id = qe.get("id")
        if class_idx >= 3:
            add_alert(report_id, "severe_dr", f"Severe/proliferative signal: {severity} — patient {patient_name}")
            # Automation: Trigger n8n for severe cases
            await trigger_n8n_automation({
                "source": "MedOrbit AI Triage",
                "patient_name": patient_name,
                "severity": severity,
                "class_idx": class_idx,
                "triage": triage,
                "report_url": f"http://localhost:5173/patients/{report_id}"
            })
        await queue_hub.broadcast(
            {
                "type": "queue_update",
                "report_id": report_id,
                "patient_name": patient_name,
                "severity": severity,
                "class": class_idx,
                "triage": triage,
            }
        )

    ai_prompt = f"""
    Retinal screening complete.
    Model Assessment: {severity} (Level {class_idx})
    Confidence: {confidence*100:.2f}%
    Risk score: {risk_score:.4f}
    Patient: {patient_name}, Age: {age}
    Triage Mode: {mode_n} -> {triage}
    """
    ai_insights = await call_ai(
        ai_prompt,
        role="doctor",
        context={
            "severity": severity,
            "class": class_idx,
            "probability": confidence,
            "risk_score": risk_score,
            "patient_name": patient_name,
            "triage_recommendation": triage,
        },
    )

    return {
        "screening_notice": "Screening Support – Non-Diagnostic",
        "severity": severity,
        "class": class_idx,
        "probability": round(confidence * 100, 2),
        "confidence_raw": confidence,
        "risk_score": round(risk_score, 4),
        "risk_percent": round(risk_score * 100, 2),
        "probabilities": probs,
        "triage": triage,
        "triage_short": triage_short(class_idx, mode_n, confidence),
        "mode": mode_n,
        "quality": quality,
        "heatmap_b64": heatmap_b64,
        "lesion_map_b64": lesion_b64,
        "image_url": image_url,
        "image_b64": image_b64,
        "patient_id": patient_legacy_id,
        "report_id": report_id,
        "queue_id": queue_id,
        "patient_name": patient_name,
        "age": age,
        "eye_side": eye_side,
        "llm_recommendation": rec,
        "classification": ai_insights.get("classification", severity),
        "confidence": ai_insights.get("confidence", round(confidence * 100)),
        "reasoning_chain": ai_insights.get(
            "reasoning_chain",
            [f"Model confidence {confidence*100:.1f}% on class {class_idx}"],
        ),
        "urgency": ai_insights.get("urgency", "Urgent" if class_idx >= 3 else "Routine"),
        "urgency_color": ai_insights.get("urgency_color", "red" if class_idx >= 3 else "green"),
        "next_steps": ai_insights.get("next_steps", rec.get("next_steps", [])),
        "full_response": ai_insights.get("full_response", "Screening analysis complete."),
    }


@app.post("/predict")
async def predict_endpoint(
    file: UploadFile = File(...),
    patient_name: str = Form(default="Anonymous"),
    age: int = Form(default=0),
    mode: str = Form(default="standard"),
    eye_side: str = Form(default="unknown"),
    user: dict = Depends(get_current_user),
):
    if file.content_type not in ("image/jpeg", "image/png", "image/jpg", "image/webp"):
        raise HTTPException(status_code=400, detail="Only image files are supported.")
    image_bytes = await file.read()
    body = await build_analysis_response(image_bytes, patient_name, age, mode, eye_side=eye_side)
    return JSONResponse(content=body)


@app.post("/upload-image")
async def upload_image(
    file: UploadFile = File(...),
    patient_name: str = Form(default="Anonymous"),
    age: int = Form(default=0),
    mode: str = Form(default="standard"),
    eye_side: str = Form(default="unknown"),
    user: dict = Depends(get_current_user),
):
    if file.content_type not in ("image/jpeg", "image/png", "image/jpg", "image/webp"):
        raise HTTPException(status_code=400, detail="Invalid image type.")
    image_bytes = await file.read()
    return await build_analysis_response(image_bytes, patient_name, age, mode, eye_side=eye_side)


@app.post("/analyze")
async def analyze_alias(
    file: UploadFile = File(...),
    patient_name: str = Form(default="Anonymous"),
    age: int = Form(default=0),
    mode: str = Form(default="standard"),
    eye_side: str = Form(default="unknown"),
    user: dict = Depends(get_current_user),
):
    """Alias for upload-image / predict — unified analysis pipeline."""
    if file.content_type not in ("image/jpeg", "image/png", "image/jpg", "image/webp"):
        raise HTTPException(status_code=400, detail="Invalid image type.")
    image_bytes = await file.read()
    return await build_analysis_response(image_bytes, patient_name, age, mode, eye_side=eye_side)


@app.post("/batch-upload")
async def batch_upload(
    files: list[UploadFile] = File(...),
    patient_name: str = Form(default="Batch"),
    mode: str = Form(default="standard"),
    user: dict = Depends(get_current_user),
):
    """Process up to 100 images; tags share patient_name prefix with index."""
    batch_id = make_batch_id()
    results = []
    for i, file in enumerate(files[:100]):
        if file.content_type not in ("image/jpeg", "image/png", "image/jpg", "image/webp"):
            continue
        raw = await file.read()
        tag = f"{patient_name}_{i+1}"
        row = await build_analysis_response(raw, tag, 0, mode, eye_side="unknown", batch_id=batch_id)
        results.append({"filename": file.filename, "tag": tag, **{k: row[k] for k in ("class", "severity", "triage", "risk_score", "probability", "quality") if k in row}})
    await queue_hub.broadcast({"type": "batch_complete", "batch_id": batch_id, "count": len(results)})
    return {"batch_id": batch_id, "count": len(results), "results": results}


@app.get("/get-results/{report_id}")
async def get_results(report_id: int, user: dict = Depends(get_current_user)):
    r = get_report_full(report_id)
    if not r:
        raise HTTPException(status_code=404, detail="Report not found")
    return {"report": r}


@app.get("/queue")
async def queue_list(user: dict = Depends(get_current_user)):
    return {"queue": list_queue_sorted(200)}


@app.delete("/queue/{qid}")
async def queue_delete(qid: int, user: dict = Depends(get_current_user)):
    # Role check: only clinical staff can dismiss
    if user.get("role") not in ("clinic", "doctor"):
        raise HTTPException(status_code=403, detail="Operational access restricted.")
    
    ok = remove_queue_entry(qid)
    if ok:
        await queue_hub.broadcast({"type": "queue_update", "queue": list_queue_sorted(50)})
    return {"success": ok}


@app.post("/mode-switch")
async def mode_switch(body: dict, user: dict = Depends(get_current_user)):
    """Client-side mode is authoritative for next analysis; server validates."""
    m = normalize_mode(body.get("mode", "standard"))
    return {"mode": m, "rules": {"standard": "class>=2 OR conf<0.6 => Refer", "preventative": "class>=1 => Refer"}}


@app.get("/alerts")
async def alerts_list(user: dict = Depends(get_current_user)):
    return {"alerts": list_alerts(True, 100)}


@app.post("/alerts/{alert_id}/ack")
async def alerts_ack(alert_id: int, user: dict = Depends(get_current_user)):
    ok = ack_alert(alert_id)
    return {"acknowledged": ok}


@app.post("/chatbot")
async def chatbot(data: dict, user: dict = Depends(get_current_user)):
    """Chatbot with live clinic context from DB."""
    messages = list(data.get("messages", []))
    role = data.get("role", "patient")
    lang = data.get("language", "en")
    ctx = clinic_info()
    ctx["queue"] = queue_summary_for_chatbot()
    extra = f"\nContext (live): {ctx}\nLanguage hint: {lang}\n"
    if messages:
        last = dict(messages[-1])
        last["content"] = (last.get("content") or "") + extra
        messages = messages[:-1] + [last]
    response_text = await call_chat(messages, role=role)
    return {"response": response_text, "context_used": True}


@app.post("/voice")
async def voice_endpoint(data: dict):
    """Returns text to be spoken client-side (Web Speech API); optional SSML hint."""
    text = data.get("text", "")
    locale = data.get("locale", "en-IN")
    return {"speak": text, "locale": locale}


@app.websocket("/ws/queue")
async def ws_queue(ws: WebSocket):
    await queue_hub.connect(ws)
    try:
        await ws.send_json({"type": "connected", "queue": list_queue_sorted(50)})
        while True:
            await ws.receive_text()
    except Exception:
        pass
    finally:
        queue_hub.disconnect(ws)


@app.get("/patients")
async def patients_endpoint():
    data = get_all_patients()
    return {"patients": data}


@app.get("/patient/{patient_id}")
async def patient_endpoint(patient_id: int):
    patient = get_patient_by_id(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    history = get_patient_history(patient_id)
    return {"patient": patient, "history": history}


@app.get("/doctors")
async def doctors_endpoint():
    data = get_doctors()
    return {"doctors": data}


@app.post("/compare")
async def compare_endpoint(
    file: UploadFile = File(...),
    patient_name: str = Form(default="Anonymous"),
    age: int = Form(default=0),
):
    image_bytes = await file.read()
    preprocessed = preprocess_image(image_bytes)
    result = predict(preprocessed)
    class_idx = result["class"]
    conf = float(result["probability"])
    std = triage_decision_label(class_idx, "standard", conf)
    prev = triage_decision_label(class_idx, "preventative", conf)
    return {
        "severity": result["severity"],
        "class": class_idx,
        "probability": round(conf * 100, 2),
        "confidence_raw": conf,
        "risk_score": result.get("risk_score"),
        "standard": {"mode": "standard", "triage": std},
        "preventative": {"mode": "preventative", "triage": prev},
        "analytics_note": "Preventative mode improves recall for Mild DR by referring at class >= 1.",
    }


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


@app.post("/ai/chat")
async def ai_chat(data: dict):
    messages = data.get("messages", [])
    role = data.get("role", "patient")
    if not messages:
        return {"response": "I didn't receive any messages. How can I help you today?"}
    response_text = await call_chat(messages, role=role)
    return {"response": response_text}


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


@app.post("/appointments")
async def book_appointment(data: dict):
    return save_appointment(data)


@app.get("/appointments")
async def list_appointments():
    return {"appointments": get_appointments()}


@app.post("/prescriptions")
async def add_prescription(data: dict):
    from supabase_client import save_prescription

    return save_prescription(data)


@app.get("/prescriptions")
async def list_prescriptions(patient_id: int = None):
    from supabase_client import get_prescriptions

    return get_prescriptions(patient_id)


@app.get("/dashboard/stats")
async def dashboard_stats(user: dict = Depends(get_current_user)):
    return get_dashboard_stats()


@app.get("/dashboard/analytics/severity")
async def severity_analytics(user: dict = Depends(get_current_user)):
    return {"distribution": get_severity_distribution()}


@app.get("/dashboard/analytics/history")
async def history_analytics(days: int = 14, user: dict = Depends(get_current_user)):
    return {"history": get_scan_history(days)}


@app.get("/dashboard/analytics/confidence")
async def confidence_analytics(user: dict = Depends(get_current_user)):
    return {"distribution": get_confidence_distribution()}


@app.get("/dashboard/logs")
async def dashboard_logs(limit: int = 10, user: dict = Depends(get_current_user)):
    return {"logs": list_recent_logs(limit)}


@app.post("/alerts/{alert_id}/reply")
async def alerts_reply(alert_id: int, data: dict, user: dict = Depends(get_current_user)):
    reply = data.get("reply", "")
    ok = add_alert_reply(alert_id, reply)
    return {"success": ok}


@app.get("/triage")
async def triage_queue(user: dict = Depends(get_current_user)):
    return {"buckets": get_triage_buckets()}


@app.get("/profile/performance")
async def profile_performance(user: dict = Depends(get_current_user)):
    uid = user.get("uid") or user.get("id")
    return get_doctor_performance(uid)


@app.post("/assistant/task")
async def assistant_task(data: dict, user: dict = Depends(get_current_user)):
    task = data.get("task", "summary")
    patient = data.get("patient", "Unknown")
    
    # Mock AI logic for "Draft Referral" etc.
    if "referral" in task.lower():
        resp = f"Official Referral: Patient {patient} shows signs of advanced retinopathy (Class 3+). Recommend urgent specialist consultation at tertiary ophthalmic center."
    elif "follow-up" in task.lower():
        resp = f"Follow-up Plan: Schedule visual acuity test and OCT scan in 3 months. Maintain glycemic control."
    else:
        resp = f"Clinical Summary: Analysis of {patient} complete. Severity within standard deviation. Monitor for flux."
    
    return {"response": resp}
    uid = user.get("uid") or user.get("id")
    if not uid:
        raise HTTPException(status_code=400, detail="User ID not found in token")
    ok = update_user_profile(uid, data)
    return {"success": ok}


@app.post("/settings/password")
async def settings_password(data: dict, user: dict = Depends(get_current_user)):
    uid = user.get("uid") or user.get("id")
    new_h = hash_password(data.get("new_password"))
    ok = update_user_password(uid, new_h)
    return {"success": ok}
