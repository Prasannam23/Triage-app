"""Sends urgent tickets to an n8n webhook and keeps a delivery log."""
import json
import logging
import os
import time
import urllib.request
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

log = logging.getLogger("uvicorn.error")
router = APIRouter(prefix="/alerts")
_db = None
_last_test = float("-inf")


def init(db, id_type: str):
    global _db
    _db = db
    with db() as c:
        c.execute(f"""CREATE TABLE IF NOT EXISTS alerts (
            id {id_type}, ticket_id INTEGER, subject TEXT NOT NULL,
            ok INTEGER NOT NULL, error TEXT, created_at TEXT NOT NULL)""")


def _send(ticket_id: int | None, ticket: dict) -> bool:
    """Posts to n8n and records the outcome. Never raises for delivery errors."""
    error = None
    try:
        request = urllib.request.Request(
            os.environ["N8N_WEBHOOK_URL"],
            data=json.dumps({"ticket_id": ticket_id, **ticket}).encode(),
            headers={"Content-Type": "application/json",
                     "X-Triage-Secret": os.getenv("N8N_WEBHOOK_SECRET", "")})
        urllib.request.urlopen(request, timeout=15).close()
    except Exception as exc:
        error = str(exc)[:200]
        log.warning("n8n alert failed: %s", error)
    with _db() as c:
        c.execute("INSERT INTO alerts (ticket_id, subject, ok, error, created_at) VALUES (?,?,?,?,?)",
                  (ticket_id, ticket["subject"], int(error is None), error,
                   datetime.now(timezone.utc).isoformat()))
    return error is None


def notify_if_urgent(ticket_id: int, ticket: dict):
    if ticket["priority"] != "urgent" or not os.getenv("N8N_WEBHOOK_URL"):
        return
    with _db() as c:  # one successful alert per ticket, even after re-triage
        sent = c.execute("SELECT id FROM alerts WHERE ticket_id=? AND ok=1", (ticket_id,)).fetchone()
    if not sent:
        _send(ticket_id, ticket)


@router.get("")
def list_alerts():
    with _db() as c:
        rows = c.execute("SELECT * FROM alerts ORDER BY id DESC LIMIT 20").fetchall()
    return {"configured": bool(os.getenv("N8N_WEBHOOK_URL")),
            "items": [{**dict(r), "ok": bool(r["ok"])} for r in rows]}


@router.post("/test")
def test_alert():
    global _last_test
    if not os.getenv("N8N_WEBHOOK_URL"):
        raise HTTPException(400, "N8N_WEBHOOK_URL is not set on the server")
    if time.monotonic() - _last_test < 30:
        raise HTTPException(429, "Wait 30 seconds between tests")
    _last_test = time.monotonic()
    ok = _send(None, {"subject": "Test alert", "priority": "urgent", "category": "other",
                      "summary": "This is a test from Triage.", "customer_email": "test@example.com"})
    return {"ok": ok}
