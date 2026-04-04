"""
Official Supabase persistence layer for patient records, doctors, and storage.
Replaced legacy WowSQL with the standard supabase-py SDK.
"""
from __future__ import annotations

import io
import os
from typing import Optional

from dotenv import load_dotenv

load_dotenv()

# Standard Names: SUPABASE_URL and SUPABASE_ANON_KEY (fallback to WOWSQL_ for legacy .env)
_PROJECT_URL = (
    (os.getenv("SUPABASE_URL") or os.getenv("WOWSQL_URL") or "").strip().rstrip("/")
)
_API_KEY = (
    os.getenv("SUPABASE_SERVICE_KEY")
    or os.getenv("SUPABASE_ANON_KEY")
    or os.getenv("WOWSQL_SERVICE_KEY")
    or os.getenv("WOWSQL_ANON_KEY")
    or ""
).strip()

SUPABASE_ENABLED = bool(_PROJECT_URL and _API_KEY)
_client = None
_BUCKET = "retina-images"

if SUPABASE_ENABLED:
    try:
        from supabase import create_client, Client
        from postgrest.exceptions import APIError

        _client: Client = create_client(_PROJECT_URL, _API_KEY)
    except Exception as e:
        print(f"Supabase client initialization failed: {e}")
        SUPABASE_ENABLED = False
        _client = None

# Backward compatibility
WOWSQL_ENABLED = SUPABASE_ENABLED


def _ensure_retina_bucket() -> bool:
    if not _client:
        return False
    try:
        # Check if bucket exists
        _client.storage.get_bucket(_BUCKET)
        return True
    except Exception:
        try:
            # Create if missing
            _client.storage.create_bucket(_BUCKET, options={"public": True})
            return True
        except Exception as e:
            print(f"Supabase storage bucket creation failed: {e}")
            return False


def save_patient_result(
    patient_name: str,
    age: int,
    severity: str,
    probability: float,
    triage: str,
    mode: str,
    image_url: str = "",
) -> dict:
    if not SUPABASE_ENABLED or not _client:
        print("Supabase disabled: simulation mode for patient_records.")
        return {"id": -1, "patient_name": patient_name, "age": age}

    data = {
        "patient_name": patient_name,
        "age": age,
        "image_url": image_url,
        "severity": severity,
        "probability": probability,
        "triage": triage,
        "mode": mode,
    }
    try:
        # Supabase API: .table().insert().execute()
        res = _client.table("patient_records").insert(data).execute()
        if res.data and len(res.data) > 0:
            rid = res.data[0].get("id")
            print(f"Record persisted (Supabase patient_records): {rid}")
            return {**data, "id": rid}
        return {"id": -1}
    except Exception as e:
        print(f"Supabase patient_records insert failed: {e}")
        return {"id": -1}


def get_all_patients() -> list:
    if not SUPABASE_ENABLED or not _client:
        return []
    try:
        res = _client.table("patient_records").select("*").order("created_at", desc=True).execute()
        return res.data or []
    except Exception as e:
        print(f"Supabase get_all_patients: {e}")
        return []


def get_patient_by_id(patient_id: int) -> dict:
    if not SUPABASE_ENABLED or not _client:
        return {}
    try:
        res = _client.table("patient_records").select("*").eq("id", patient_id).execute()
        return res.data[0] if res.data else {}
    except Exception as e:
        print(f"Supabase get_patient_by_id: {e}")
        return {}


def get_patient_history(patient_id: int) -> list:
    if not SUPABASE_ENABLED or not _client:
        return []
    try:
        res = (
            _client.table("history")
            .select("*")
            .eq("patient_id", patient_id)
            .order("created_at", desc=True)
            .execute()
        )
        return res.data or []
    except Exception as e:
        print(f"Supabase get_patient_history: {e}")
        return []


def get_doctors() -> list:
    if not SUPABASE_ENABLED or not _client:
        return []
    try:
        res = _client.table("doctor").select("*").execute()
        return res.data or []
    except Exception as e:
        print(f"Supabase doctor query: {e}")
        return []


def upload_image_to_storage(file_bytes: bytes, filename: str) -> str:
    if not SUPABASE_ENABLED or not _client:
        print("Supabase storage skipped (disabled).")
        return ""
    try:
        if not _ensure_retina_bucket():
            return ""
        
        # Standard Supabase Storage upload
        _client.storage.from_(_BUCKET).upload(
            path=filename,
            file=file_bytes,
            file_options={"content-type": "image/jpeg"}
        )
        # Standard Supabase dynamic URL
        return _client.storage.from_(_BUCKET).get_public_url(filename)
    except Exception as e:
        # Check if already exists? Supabase returns 409 if exists.
        print(f"Supabase storage upload error/notice: {e}")
        try:
             return _client.storage.from_(_BUCKET).get_public_url(filename)
        except:
             return ""


def save_appointment(data: dict) -> dict:
    if not SUPABASE_ENABLED or not _client:
        return {"id": -1, "status": "simulated", **data}
    try:
        # 1. Collision check for the same doctor at the same date and time
        doctor_id = data.get("doctor_id")
        appt_date = data.get("date")
        appt_time = data.get("time")
        
        # Check existing data
        existing = _client.table("appointments").select("id").eq("doctor_id", doctor_id).eq("date", appt_date).eq("time", appt_time).execute()
        if existing.data and len(existing.data) > 0:
            return {"id": -1, "error": "collision", "message": "Slot already reserved by another patient."}
            
        res = _client.table("appointments").insert(data).execute()
        if res.data:
            rid = res.data[0].get("id")
            return {**data, "id": rid}
        return {"id": -1, "error": "empty_response"}
    except Exception as e:
        print(f"Supabase appointment save: {e}")
        return {"id": -1, "error": str(e)}


def get_appointments() -> list:
    if not SUPABASE_ENABLED or not _client:
        return []
    try:
        res = _client.table("appointments").select("*").order("date", desc=True).execute()
        return res.data or []
    except Exception as e:
        print(f"Supabase get_appointments: {e}")
        return []


def save_prescription(data: dict) -> dict:
    if not SUPABASE_ENABLED or not _client:
        return {"id": -1, **data}
    try:
        res = _client.table("prescriptions").insert(data).execute()
        if res.data:
            rid = res.data[0].get("id")
            return {**data, "id": rid}
        return {"id": -1}
    except Exception as e:
        print(f"Supabase prescription save: {e}")
        return {"id": -1}


def get_prescriptions(patient_id: Optional[int] = None) -> list:
    if not SUPABASE_ENABLED or not _client:
        return []
    try:
        query = _client.table("prescriptions").select("*")
        if patient_id is not None:
            query = query.eq("patient_id", patient_id)
        res = query.order("created_at", desc=True).execute()
        return res.data or []
    except Exception as e:
        print(f"Supabase get_prescriptions: {e}")
        return []


def supabase_register(email: str, password: str, full_name: str, role: str):
    if not SUPABASE_ENABLED or not _client:
         return None
    try:
        # Use admin to create user since we have service key
        # This makes it easier to set metadata directly
        res = _client.auth.admin.create_user({
            "email": email,
            "password": password,
            "user_metadata": {"full_name": full_name, "role": role},
            "email_confirm": True
        })
        return res.user if res.user else None
    except Exception as e:
        print(f"Supabase Auth Register Error: {e}")
        return None

def supabase_login(email: str, password: str):
    if not SUPABASE_ENABLED or not _client:
        return None
    try:
        res = _client.auth.sign_in_with_password({"email": email, "password": password})
        if res.user and res.session:
            return {"user": res.user, "session": res.session}
        return None
    except Exception as e:
        print(f"Supabase Auth Login Error: {e}")
        return None
