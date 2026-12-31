import logging
import os
import sqlite3
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager, contextmanager
from datetime import datetime, timezone
from typing import Annotated, Literal
from zoneinfo import ZoneInfo

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, StringConstraints

load_dotenv()

import alerts  # noqa: E402
import triage_ai  # noqa: E402

DB_PATH = os.getenv("DATABASE_PATH", "triage.db")
DATABASE_URL = os.getenv("DATABASE_URL", "")  # Postgres; empty means local SQLite
TIMEZONE = ZoneInfo(os.getenv("APP_TIMEZONE", "Asia/Kolkata"))
ORIGINS = [o.strip().rstrip("/") for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")]
log = logging.getLogger("uvicorn.error")
pool = ThreadPoolExecutor(max_workers=4)

Status = Literal["open", "in_progress", "resolved"]
Priority = Literal["low", "medium", "high", "urgent"]
Category = Literal["billing", "bug", "feature_request", "account", "other"]
COLUMNS = ("id, subject, body, customer_email, category, priority, summary, "
           "status, triage_status, created_at, updated_at")


class Postgres:
    """Lets the SQLite-style `?` queries run on Postgres."""

    def __init__(self, conn):
        self.conn = conn

    def execute(self, sql, args=()):
        return self.conn.execute(sql.replace("?", "%s"), args)


@contextmanager
def db():
    if DATABASE_URL:
        import psycopg
        from psycopg.rows import dict_row

        with psycopg.connect(DATABASE_URL, row_factory=dict_row, connect_timeout=10) as conn:
            yield Postgres(conn)
        return
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    try:
        with conn:
            yield conn
    finally:
        conn.close()


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def init_db():
    id_type = "SERIAL PRIMARY KEY" if DATABASE_URL else "INTEGER PRIMARY KEY AUTOINCREMENT"
    with db() as c:
        c.execute(f"""CREATE TABLE IF NOT EXISTS tickets (
            id {id_type},
            subject TEXT NOT NULL, body TEXT NOT NULL, customer_email TEXT NOT NULL,
            category TEXT, priority TEXT, summary TEXT,
            status TEXT NOT NULL DEFAULT 'open',
            triage_status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
            resolved_at TEXT, triage_seconds REAL)""")


def run_triage(ticket_id: int):
    started = time.monotonic()
    try:
        with db() as c:
            row = c.execute("SELECT subject, body, customer_email FROM tickets WHERE id=?", (ticket_id,)).fetchone()
        if row is None:
            return
        result = triage_ai.classify(row["subject"], row["body"])
        with db() as c:
            c.execute(
                "UPDATE tickets SET category=?, priority=?, summary=?, triage_status='done', "
                "triage_seconds=?, updated_at=? WHERE id=?",
                (result["category"], result["priority"], result["summary"],
                 time.monotonic() - started, now(), ticket_id))
        try:
            alerts.notify_if_urgent(ticket_id, {
                **result, "subject": row["subject"], "customer_email": row["customer_email"]})
        except Exception:
            log.exception("Alert failed for ticket %s", ticket_id)
    except Exception:
        log.exception("Triage failed for ticket %s", ticket_id)
        with db() as c:
            c.execute("UPDATE tickets SET triage_status='failed', updated_at=? WHERE id=?",
                      (now(), ticket_id))


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    alerts.init(db, "SERIAL PRIMARY KEY" if DATABASE_URL else "INTEGER PRIMARY KEY AUTOINCREMENT")
    if not os.getenv("ANTHROPIC_API_KEY"):
        log.warning("ANTHROPIC_API_KEY is not set: using keyword rules instead of AI")
    # Finish any tickets left pending by a restart.
    with db() as c:
        pending = [r["id"] for r in c.execute("SELECT id FROM tickets WHERE triage_status='pending'")]
    for ticket_id in pending:
        pool.submit(run_triage, ticket_id)
    yield


app = FastAPI(title="Triage API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS,
                   allow_methods=["GET", "POST", "PATCH", "DELETE"],
                   allow_headers=["Content-Type"])
app.include_router(alerts.router)


class NewTicket(BaseModel):
    subject: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=200)]
    body: Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=5000)]
    customer_email: EmailStr


class StatusUpdate(BaseModel):
    status: Status


def fetch(ticket_id: int) -> dict:
    with db() as c:
        row = c.execute(f"SELECT {COLUMNS} FROM tickets WHERE id=?", (ticket_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "Ticket not found")
    return dict(row)


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/tickets")
def list_tickets(status: Status | None = None, priority: Priority | None = None,
                 category: Category | None = None, search: str | None = None,
                 page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100)):
    where, args = [], []
    for column, value in (("status", status), ("priority", priority), ("category", category)):
        if value:
            where.append(f"{column}=?")
            args.append(value)
    if search and search.strip():
        term = search.strip().lower().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        where.append("(" + " OR ".join(
            f"LOWER({col}) LIKE ? ESCAPE '\\'" for col in ("subject", "body", "customer_email")) + ")")
        args += [f"%{term}%"] * 3
    clause = f"WHERE {' AND '.join(where)}" if where else ""
    with db() as c:
        total = c.execute(f"SELECT COUNT(*) AS n FROM tickets {clause}", args).fetchone()["n"]
        rows = c.execute(f"SELECT {COLUMNS} FROM tickets {clause} ORDER BY id DESC LIMIT ? OFFSET ?",
                         [*args, page_size, (page - 1) * page_size]).fetchall()
    return {"items": [dict(r) for r in rows], "total": total, "page": page, "page_size": page_size}


@app.post("/tickets", status_code=201)
def create_ticket(data: NewTicket):
    stamp = now()
    with db() as c:
        ticket_id = c.execute(
            "INSERT INTO tickets (subject, body, customer_email, created_at, updated_at) "
            "VALUES (?,?,?,?,?) RETURNING id",
            (data.subject, data.body, data.customer_email, stamp, stamp)).fetchone()["id"]
    ticket = fetch(ticket_id)
    pool.submit(run_triage, ticket_id)
    return ticket


@app.get("/tickets/{ticket_id}")
def get_ticket(ticket_id: int):
    return fetch(ticket_id)


@app.patch("/tickets/{ticket_id}")
def update_status(ticket_id: int, data: StatusUpdate):
    current = fetch(ticket_id)
    if current["status"] != data.status:
        stamp = now()
        with db() as c:
            c.execute("UPDATE tickets SET status=?, resolved_at=?, updated_at=? WHERE id=?",
                      (data.status, stamp if data.status == "resolved" else None, stamp, ticket_id))
    return fetch(ticket_id)


@app.post("/tickets/{ticket_id}/retriage")
def retriage(ticket_id: int):
    fetch(ticket_id)
    with db() as c:
        c.execute("UPDATE tickets SET triage_status='pending', updated_at=? WHERE id=?",
                  (now(), ticket_id))
    ticket = fetch(ticket_id)
    pool.submit(run_triage, ticket_id)
    return ticket


@app.delete("/tickets/{ticket_id}", status_code=204)
def delete_ticket(ticket_id: int):
    fetch(ticket_id)
    with db() as c:
        c.execute("DELETE FROM tickets WHERE id=?", (ticket_id,))
    return Response(status_code=204)


@app.get("/stats")
def stats():
    midnight = datetime.now(TIMEZONE).replace(hour=0, minute=0, second=0, microsecond=0)
    since = midnight.astimezone(timezone.utc).isoformat()
    with db() as c:
        one = lambda sql, *a: c.execute(sql, a).fetchone()["n"]
        group = lambda col: {r["k"]: r["n"] for r in c.execute(
            f"SELECT {col} AS k, COUNT(*) AS n FROM tickets WHERE {col} IS NOT NULL GROUP BY {col}").fetchall()}
        return {
            "total": one("SELECT COUNT(*) AS n FROM tickets"),
            "open": one("SELECT COUNT(*) AS n FROM tickets WHERE status='open'"),
            "urgent": one("SELECT COUNT(*) AS n FROM tickets WHERE priority='urgent' AND status!='resolved'"),
            "resolved_today": one("SELECT COUNT(*) AS n FROM tickets WHERE resolved_at>=?", since),
            "by_category": group("category"),
            "by_priority": group("priority"),
            "avg_triage_seconds": one("SELECT AVG(triage_seconds) AS n FROM tickets"),
        }
