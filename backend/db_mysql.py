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


def update_user_profile(user_id: int, data: dict) -> bool:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                "UPDATE users SET full_name = %s, email = %s WHERE id = %s",
                (data.get("full_name"), data.get("email"), user_id),
            )
            return cur.rowcount > 0
    with _lock:
        for email, u in _memory["users"].items():
            if u["id"] == user_id:
                u["full_name"] = data.get("full_name", u["full_name"])
                u["email"] = data.get("email", u["email"])
                return True
    return False


def update_user_password(user_id: int, new_hash: str) -> bool:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("UPDATE users SET password_hash = %s WHERE id = %s", (new_hash, user_id))
            return cur.rowcount > 0
    with _lock:
        for u in _memory["users"].values():
            if u["id"] == user_id:
                u["password_hash"] = new_hash
                return True
    return False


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
            "created_at": datetime.utcnow().isoformat() + "Z",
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


def remove_queue_entry(queue_id: int) -> bool:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("DELETE FROM queue_entries WHERE id = %s", (queue_id,))
            return cur.rowcount > 0
    with _lock:
        new_q = [x for x in _memory["queue"] if x["id"] != queue_id]
        changed = len(new_q) != len(_memory["queue"])
        _memory["queue"] = new_q
        return changed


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


def get_dashboard_stats() -> dict:
    c = _conn()
    now_date = datetime.utcnow().strftime("%Y-%m-%d")
    if c:
        with c.cursor() as cur:
            cur.execute("SELECT COUNT(*) as count FROM users WHERE role = 'doctor'")
            doctors = cur.fetchone()["count"]
            cur.execute("SELECT COUNT(*) as count FROM patients")
            patients = cur.fetchone()["count"]
            cur.execute("SELECT COUNT(*) as count FROM reports")
            reports = cur.fetchone()["count"]
            cur.execute("SELECT COUNT(*) as count FROM reports WHERE class_idx >= 3")
            critical = cur.fetchone()["count"]
            cur.execute("SELECT COUNT(*) as count FROM reports WHERE DATE(created_at) = %s", (now_date,))
            today = cur.fetchone()["count"]
            cur.execute("SELECT AVG(confidence) as avg FROM reports")
            avg_conf = cur.fetchone()["avg"] or 0
            return {
                "doctors": doctors,
                "patients": patients,
                "reports": reports,
                "critical": critical,
                "today": today,
                "avg_confidence": round(float(avg_conf) * 100, 1),
            }
    with _lock:
        doctors = sum(1 for u in _memory["users"].values() if u["role"] == "doctor")
        patients = len(_memory["patients"])
        reports = len(_memory["reports"])
        critical = sum(1 for r in _memory["reports"].values() if r["class_idx"] >= 3)
        today = sum(1 for r in _memory["reports"].values() if r.get("created_at", "").split("T")[0] == now_date)
        conf_list = [r["confidence"] for r in _memory["reports"].values()]
        avg_conf = sum(conf_list) / len(conf_list) if conf_list else 0
        return {
            "doctors": doctors,
            "patients": patients,
            "reports": reports,
            "critical": critical,
            "today": today,
            "avg_confidence": round(avg_conf * 100, 1),
        }


def get_severity_distribution() -> list:
    c = _conn()
    labels = ["No DR", "Mild", "Moderate", "Severe", "Proliferative DR"]
    if c:
        with c.cursor() as cur:
            cur.execute("SELECT severity_label, COUNT(*) as count FROM reports GROUP BY severity_label")
            rows = cur.fetchall() or []
            lookup = {r["severity_label"]: r["count"] for r in rows}
            return [{"severity_label": l, "count": lookup.get(l, 0)} for l in labels]
    with _lock:
        dist = {}
        for r in _memory["reports"].values():
            s = r["severity_label"]
            dist[s] = dist.get(s, 0) + 1
        return [{"severity_label": l, "count": dist.get(l, 0)} for l in labels]


def get_scan_history(days: int = 14) -> list:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                "SELECT DATE(created_at) as date, COUNT(*) as count FROM reports GROUP BY date ORDER BY date LIMIT %s",
                (days,),
            )
            return cur.fetchall() or []
    with _lock:
        return [{"date": "Today", "count": len(_memory["reports"])}]


def get_confidence_distribution() -> list:
    """Bin reports into 10% ranges for dashboard charting."""
    bins = {f"{i*10}-{(i+1)*10}%": 0 for i in range(10)}
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("SELECT confidence FROM reports")
            rows = cur.fetchall() or []
            for r in rows:
                idx = min(9, int(float(r["confidence"]) * 10))
                key = list(bins.keys())[idx]
                bins[key] += 1
    else:
        with _lock:
            for r in _memory["reports"].values():
                idx = min(9, int(float(r["confidence"]) * 10))
                key = list(bins.keys())[idx]
                bins[key] += 1
    return [{"bin": k, "count": v} for k, v in bins.items()]


def add_alert_reply(alert_id: int, reply: str) -> bool:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("UPDATE alerts SET reply = %s, acknowledged = 1 WHERE id = %s", (reply, alert_id))
            return cur.rowcount > 0
    with _lock:
        for a in _memory["alerts"]:
            if a["id"] == alert_id:
                a["reply"] = reply
                a["acknowledged"] = 1
                return True
    return False


def list_recent_logs(limit: int = 10) -> list:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                """SELECT r.id, p.display_name AS patient_name, r.severity_label, r.confidence,
                   r.triage_decision, r.created_at
                   FROM reports r
                   JOIN images i ON i.id = r.image_id
                   JOIN patients p ON p.id = i.patient_id
                   ORDER BY r.created_at DESC LIMIT %s""",
                (limit,),
            )
            return cur.fetchall() or []
    with _lock:
        logs = []
        for rid, r in list(_memory["reports"].items())[-limit:]:
            iid = r.get("image_id")
            img = _memory["images"].get(iid, {})
            pid = img.get("patient_id")
            pat = _memory["patients"].get(pid, {})
            logs.append({
                "id": rid,
                "patient_name": pat.get("display_name", "Anonymous"),
                "severity_label": r["severity_label"],
                "confidence": r["confidence"],
                "triage_decision": r.get("triage_decision", ""),
                "created_at": r.get("created_at"),
            })
        return sorted(logs, key=lambda x: x["created_at"], reverse=True)


def get_triage_buckets() -> dict:
    """Group reports into Critical, High Risk, Moderate, Stable for the Triage board."""
    buckets = {"critical": [], "high_risk": [], "moderate": [], "stable": []}
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                """SELECT r.*, p.display_name AS patient_name, i.eye_side, r.created_at
                   FROM reports r
                   JOIN images i ON i.id = r.image_id
                   JOIN patients p ON p.id = i.patient_id
                   ORDER BY r.created_at DESC LIMIT 100"""
            )
            rows = cur.fetchall() or []
            for r in rows:
                c_idx = r["class_idx"]
                conf = float(r["confidence"])
                mode = r.get("triage_mode", "standard")
                
                if c_idx >= 3:
                    buckets["critical"].append(r)
                elif c_idx == 2 or (mode == "preventative" and c_idx == 1) or conf < 0.7:
                    buckets["high_risk"].append(r)
                elif c_idx == 1:
                    buckets["moderate"].append(r)
                else:
                    buckets["stable"].append(r)
    return buckets


def get_doctor_performance(doctor_id: int) -> dict:
    """Mock/Real summary stats for a doctor's profile performance panel."""
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("SELECT COUNT(*) as patients FROM patients")
            p_count = cur.fetchone()["patients"]
            cur.execute("SELECT COUNT(*) as reports FROM reports")
            r_count = cur.fetchone()["reports"]
            cur.execute("SELECT COUNT(*) as critical FROM reports WHERE class_idx >= 3")
            c_count = cur.fetchone()["critical"]
            cur.execute("SELECT AVG(confidence) as avg_conf FROM reports")
            avg_conf = cur.fetchone()["avg_conf"] or 0
            return {
                "patients": p_count,
                "reports": r_count,
                "critical": c_count,
                "avg_confidence": f"{round(float(avg_conf)*100, 1)}%"
            }
    return {"patients": 27, "reports": 56, "critical": 24, "avg_confidence": "87.9%"}
