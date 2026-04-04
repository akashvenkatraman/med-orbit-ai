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
            return {"doctors": doctors, "patients": patients, "reports": reports, "critical": critical}
    # Fallback memory
    with _lock:
        doctors = sum(1 for u in _memory["users"].values() if u["role"] == "doctor")
        patients = len(_memory["patients"])
        reports = len(_memory["reports"])
        critical = sum(1 for r in _memory["reports"].values() if r["class_idx"] >= 3)
        return {"doctors": doctors, "patients": patients, "reports": reports, "critical": critical}


def get_severity_distribution() -> list:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute("SELECT severity_label, COUNT(*) as count FROM reports GROUP BY severity_label")
            return cur.fetchall() or []
    with _lock:
        dist = {}
        for r in _memory["reports"].values():
            s = r["severity_label"]
            dist[s] = dist.get(s, 0) + 1
        return [{"severity_label": k, "count": v} for k, v in dist.items()]


def get_scan_history(days: int = 14) -> list:
    c = _conn()
    if c:
        with c.cursor() as cur:
            cur.execute(
                "SELECT DATE(created_at) as date, COUNT(*) as count FROM reports WHERE created_at > DATE_SUB(NOW(), INTERVAL %s DAY) GROUP BY date ORDER BY date",
                (days,),
            )
            return cur.fetchall() or []
    # In-memory history is simplistic
    with _lock:
        return [{"date": "Today", "count": len(_memory["reports"])}]
