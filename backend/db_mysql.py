"""
WOWSQL / MySQL persistence with in-memory fallback for offline / dev.
"""
from __future__ import annotations

import json
import os
import threading
import uuid
from datetime import datetime
from typing import Any, Optional

from dotenv import load_dotenv

load_dotenv()

MYSQL_HOST = os.getenv("SUPABASE_HOST", os.getenv("WOWSQL_HOST", os.getenv("MYSQL_HOST", "localhost")))
MYSQL_PORT = int(os.getenv("SUPABASE_PORT", os.getenv("WOWSQL_PORT", os.getenv("MYSQL_PORT", "3306"))))
MYSQL_USER = os.getenv("SUPABASE_USER", os.getenv("WOWSQL_USER", os.getenv("MYSQL_USER", "root")))
MYSQL_PASSWORD = os.getenv("SUPABASE_PASSWORD", os.getenv("WOWSQL_PASSWORD", os.getenv("MYSQL_PASSWORD", "")))
MYSQL_DATABASE = os.getenv("SUPABASE_DATABASE", os.getenv("WOWSQL_DATABASE", os.getenv("MYSQL_DATABASE", "retina_dr")))

_pool = None
_memory: dict[str, Any] = {"users": {}, "patients": {}, "images": {}, "reports": {}, "queue": [], "alerts": []}
_lock = threading.Lock()
_next_id = {"users": 1, "patients": 1, "images": 1, "reports": 1, "queue": 1, "alerts": 1}


def _conn():
    global _pool
    if _pool is None:
        try:
            import pymysql

            _pool = pymysql.connect(
                host=MYSQL_HOST,
                port=MYSQL_PORT,
                user=MYSQL_USER,
                password=MYSQL_PASSWORD,
                database=MYSQL_DATABASE,
                charset="utf8mb4",
                cursorclass=pymysql.cursors.DictCursor,
                autocommit=True,
            )
        except Exception as e:
            print(f"MySQL unavailable ({e}), using in-memory store.")
            _pool = False
    return _pool if _pool is not False else None


def mysql_enabled() -> bool:
    return _conn() is not None


def clinic_info() -> dict:
    """Static clinic info for chatbot / UI."""
    return {
        "name": "Retina Rural Screening Network",
        "location": "India — mobile eye camp units",
        "contact": "+91-1800-RETINA-1",
        "hours": "Camp hours: 08:00–18:00 IST",
        "doctor_availability": "On-call ophthalmologist queue (see live queue)",
    }


# ── Users ───────────────────────────────────────────────────────────────


def create_user(email: str, password_hash: str, full_name: str, role: str) -> dict:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                """INSERT INTO users (email, password_hash, full_name, role)
                   VALUES (%s, %s, %s, %s)""",
                (email.lower(), password_hash, full_name, role),
            )
            uid = cur.lastrowid
        return {"id": uid, "email": email.lower(), "full_name": full_name, "role": role}
    with _lock:
        uid = _next_id["users"]
        _next_id["users"] += 1
        u = {"id": uid, "email": email.lower(), "password_hash": password_hash, "full_name": full_name, "role": role}
        _memory["users"][email.lower()] = u
        return {"id": uid, "email": u["email"], "full_name": full_name, "role": role}


def get_user_by_email(email: str) -> Optional[dict]:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("SELECT * FROM users WHERE email = %s LIMIT 1", (email.lower(),))
            return cur.fetchone()
    with _lock:
        return _memory["users"].get(email.lower())


def get_user_by_id(user_id: int) -> Optional[dict]:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("SELECT id, email, full_name, role, preferred_language FROM users WHERE id = %s", (user_id,))
            return cur.fetchone()
    with _lock:
        for u in _memory["users"].values():
            if u["id"] == user_id:
                return {k: v for k, v in u.items() if k != "password_hash"}
    return None


# ── Patients & pipeline ────────────────────────────────────────────────


def create_patient(display_name: str, age: Optional[int], user_id: Optional[int] = None) -> dict:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                "INSERT INTO patients (user_id, display_name, age) VALUES (%s, %s, %s)",
                (user_id, display_name, age),
            )
            pid = cur.lastrowid
        return {"id": pid, "display_name": display_name, "age": age}
    with _lock:
        pid = _next_id["patients"]
        _next_id["patients"] += 1
        row = {"id": pid, "user_id": user_id, "display_name": display_name, "age": age}
        _memory["patients"][pid] = row
        return row


def create_image_record(
    patient_id: int,
    eye_side: str,
    storage_url: str,
    quality_score: float,
    quality_flags: dict,
    batch_id: Optional[str],
) -> dict:
    c = _conn()
    flags_json = json.dumps(quality_flags)
    if c:
        with c.cursor() as cur:
            cur.execute(
                """INSERT INTO images (patient_id, eye_side, storage_url, quality_score, quality_flags, batch_id)
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (patient_id, eye_side, storage_url, quality_score, flags_json, batch_id),
            )
            iid = cur.lastrowid
        return {"id": iid}
    with _lock:
        iid = _next_id["images"]
        _next_id["images"] += 1
        _memory["images"][iid] = {
            "id": iid,
            "patient_id": patient_id,
            "eye_side": eye_side,
            "storage_url": storage_url,
            "quality_score": quality_score,
            "quality_flags": quality_flags,
            "batch_id": batch_id,
        }
        return {"id": iid}


def create_report(
    image_id: int,
    class_idx: int,
    severity_label: str,
    confidence: float,
    risk_score: float,
    triage_decision: str,
    triage_mode: str,
    heatmap_b64: str,
    lesion_map_b64: str,
    ai_recommendation: Optional[dict],
) -> dict:
    c = _conn()
    ai_json = json.dumps(ai_recommendation) if ai_recommendation else None
    if c:
        with c.cursor() as cur:
            cur.execute(
                """INSERT INTO reports (image_id, class_idx, severity_label, confidence, risk_score,
                   triage_decision, triage_mode, heatmap_b64, lesion_map_b64, ai_recommendation)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (
                    image_id,
                    class_idx,
                    severity_label,
                    confidence,
                    risk_score,
                    triage_decision,
                    triage_mode,
                    heatmap_b64,
                    lesion_map_b64,
                    ai_json,
                ),
            )
            rid = cur.lastrowid
        return {"id": rid}
    with _lock:
        rid = _next_id["reports"]
        _next_id["reports"] += 1
        _memory["reports"][rid] = {
            "id": rid,
            "image_id": image_id,
            "class_idx": class_idx,
            "severity_label": severity_label,
            "confidence": confidence,
            "risk_score": risk_score,
            "triage_decision": triage_decision,
            "triage_mode": triage_mode,
            "heatmap_b64": heatmap_b64[:2000] if heatmap_b64 else "",
            "lesion_map_b64": lesion_map_b64[:2000] if lesion_map_b64 else "",
        }
        return {"id": rid}


def queue_priority(class_idx: int, risk: float, confidence: float) -> float:
    return class_idx * 10000.0 + risk * 100.0 + confidence


def add_queue_entry(
    report_id: int,
    patient_name: str,
    class_idx: int,
    risk: float,
    confidence: float,
    severity_label: str = "",
    triage_decision: str = "",
) -> dict:
    status = "critical" if class_idx >= 3 else ("moderate" if class_idx >= 1 else "normal")
    pri = queue_priority(class_idx, risk, confidence)
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                """INSERT INTO queue_entries (report_id, patient_name, priority_score, status,
                   sort_severity, sort_risk, sort_confidence)
                   VALUES (%s, %s, %s, %s, %s, %s, %s)""",
                (report_id, patient_name, pri, status, class_idx, risk, confidence),
            )
            qid = cur.lastrowid
        return {"id": qid, "priority_score": pri, "status": status}
    with _lock:
        qid = _next_id["queue"]
        _next_id["queue"] += 1
        entry = {
            "id": qid,
            "report_id": report_id,
            "patient_name": patient_name,
            "priority_score": pri,
            "status": status,
            "sort_severity": class_idx,
            "sort_risk": risk,
            "sort_confidence": confidence,
            "class_idx": class_idx,
            "severity_label": severity_label,
            "risk_score": risk,
            "confidence": confidence,
            "triage_decision": triage_decision,
            "inserted_at": datetime.utcnow().isoformat() + "Z",
        }
        _memory["queue"].append(entry)
        _memory["queue"].sort(key=lambda x: -x["priority_score"])
        return {"id": qid, "priority_score": pri, "status": status}


def list_queue_sorted(limit: int = 200) -> list:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                """SELECT q.*, r.class_idx, r.severity_label, r.risk_score, r.confidence, r.triage_decision
                   FROM queue_entries q
                   JOIN reports r ON r.id = q.report_id
                   ORDER BY q.priority_score DESC LIMIT %s""",
                (limit,),
            )
            return cur.fetchall() or []
    with _lock:
        return list(_memory["queue"])[:limit]


def add_alert(report_id: int, alert_type: str, message: str) -> dict:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                "INSERT INTO alerts (report_id, alert_type, message) VALUES (%s, %s, %s)",
                (report_id, alert_type, message),
            )
            aid = cur.lastrowid
        return {"id": aid}
    with _lock:
        aid = _next_id["alerts"]
        _next_id["alerts"] += 1
        a = {"id": aid, "report_id": report_id, "alert_type": alert_type, "message": message, "acknowledged": 0}
        _memory["alerts"].insert(0, a)
        return {"id": aid}


def list_alerts(unack_only: bool = True, limit: int = 50) -> list:
    c = _conn()
    if c:
        with c.cursor() as cur:
            if unack_only:
                cur.execute(
                    "SELECT * FROM alerts WHERE acknowledged = 0 ORDER BY created_at DESC LIMIT %s",
                    (limit,),
                )
            else:
                cur.execute("SELECT * FROM alerts ORDER BY created_at DESC LIMIT %s", (limit,))
            return cur.fetchall() or []
    with _lock:
        rows = [a for a in _memory["alerts"] if not unack_only or not a.get("acknowledged")]
        return rows[:limit]


def ack_alert(alert_id: int) -> bool:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("UPDATE alerts SET acknowledged = 1 WHERE id = %s", (alert_id,))
            return cur.rowcount > 0
    with _lock:
        for a in _memory["alerts"]:
            if a["id"] == alert_id:
                a["acknowledged"] = 1
                return True
    return False


def get_report_full(report_id: int) -> Optional[dict]:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                """SELECT r.*, i.storage_url, i.eye_side, p.display_name AS patient_name
                   FROM reports r
                   JOIN images i ON i.id = r.image_id
                   JOIN patients p ON p.id = i.patient_id
                   WHERE r.id = %s""",
                (report_id,),
            )
            return cur.fetchone()
    with _lock:
        r = _memory["reports"].get(report_id)
        if not r:
            return None
        iid = r.get("image_id")
        img = _memory["images"].get(iid, {})
        pid = img.get("patient_id")
        pat = _memory["patients"].get(pid, {})
        out = {**r, "storage_url": img.get("storage_url", ""), "eye_side": img.get("eye_side"), "patient_name": pat.get("display_name")}
        return out


def queue_summary_for_chatbot() -> str:
    rows = list_queue_sorted(20)
    if not rows:
        return "Queue is empty."
    parts = [f"{i+1}. {r.get('patient_name', 'Unknown')} — {r.get('severity_label', '')} (priority {r.get('priority_score', 0):.1f})" for i, r in enumerate(rows[:10])]
    return "Current queue (top): " + "; ".join(parts)


def make_batch_id() -> str:
    return str(uuid.uuid4())
