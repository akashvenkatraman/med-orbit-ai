import os
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

SUPABASE_ENABLED = True
supabase = None

try:
    from supabase import create_client, Client
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
except Exception as e:
    print(f"Supabase client unavailable: {e}")
    print("Continuing in offline mode; history/dropdown features will be disabled.")
    SUPABASE_ENABLED = False


def save_patient_result(
    patient_name: str,
    age: int,
    severity: str,
    probability: float,
    triage: str,
    mode: str,
    image_url: str = "",
) -> dict:
    if not SUPABASE_ENABLED:
        print("Supabase disabled: Simulation mode active.")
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
        result = supabase.table("patient_records").insert(data).execute()
        if result.data:
            print(f"Record successfully persisted: {result.data[0]['id']}")
            return result.data[0]
        return {"id": -1}
    except Exception as e:
        print(f"Database insertion failed: {e}")
        return {"id": -1}


def get_all_patients() -> list:
    if not SUPABASE_ENABLED:
        return []

    result = (
        supabase.table("patient_records")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


def get_patient_by_id(patient_id: int) -> dict:
    if not SUPABASE_ENABLED:
        return {}

    result = (
        supabase.table("patient_records")
        .select("*")
        .eq("id", patient_id)
        .execute()
    )
    return result.data[0] if result.data else {}


def get_patient_history(patient_id: int) -> list:
    if not SUPABASE_ENABLED:
        return []

    result = (
        supabase.table("history")
        .select("*")
        .eq("patient_id", patient_id)
        .execute()
    )
    return result.data or []


def get_doctors() -> list:
    if not SUPABASE_ENABLED:
        return []

    try:
        result = supabase.table("doctor").select("*").execute()
        return result.data or []
    except Exception as e:
        print(f"Supabase query failed (doctor table): {e}")
        return []


def upload_image_to_storage(file_bytes: bytes, filename: str) -> str:
    """Upload image to Supabase storage and return public URL."""
    if not SUPABASE_ENABLED:
        print('Supabase not enabled: skipping image upload.')
        return ""

    try:
        supabase.storage.from_("retina-images").upload(
            path=filename,
            file=file_bytes,
            file_options={"content-type": "image/jpeg"},
        )
        public_url = supabase.storage.from_("retina-images").get_public_url(filename)
        return public_url
    except Exception as e:
        print(f"Storage upload error: {e}")
        return ""

def save_appointment(data: dict) -> dict:
    if not SUPABASE_ENABLED:
        return {"id": -1, "status": "simulated", **data}
    try:
        result = supabase.table("appointments").insert(data).execute()
        if result.data:
            return result.data[0]
        else:
            print("Supabase returned empty data for appointment insert.")
            return {"id": -1, "error": "empty_response"}
    except Exception as e:
        print(f"Appointment save failed (DB Error): {e}")
        return {"id": -1, "error": str(e)}

def get_appointments() -> list:
    if not SUPABASE_ENABLED:
        return []
    try:
        result = supabase.table("appointments").select("*").order("date").execute()
        return result.data or []
    except Exception as e:
        print(f"Fetch appointments failed: {e}")
        return []

def save_prescription(data: dict) -> dict:
    if not SUPABASE_ENABLED:
        return {"id": -1, **data}
    try:
        result = supabase.table("prescriptions").insert(data).execute()
        return result.data[0] if result.data else {"id": -1}
    except Exception as e:
        print(f"Prescription save failed: {e}")
        return {"id": -1}

def get_prescriptions(patient_id: int = None) -> list:
    if not SUPABASE_ENABLED:
        return []
    try:
        query = supabase.table("prescriptions").select("*")
        if patient_id:
            query = query.eq("patient_id", patient_id)
        result = query.execute()
        return result.data or []
    except Exception as e:
        print(f"Fetch prescriptions failed: {e}")
        return []
