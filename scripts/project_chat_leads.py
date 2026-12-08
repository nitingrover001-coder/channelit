"""Private enquiry storage, email alerts and funnel counts."""
from contextlib import closing
from email.message import EmailMessage
import os
from pathlib import Path
import smtplib
import sqlite3
import ssl

RECIPIENT = "nitin@channelit.co.in"


def initialize(path):
    Path(path).touch(mode=0o600, exist_ok=True)
    with closing(sqlite3.connect(path)) as db, db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS chat_events (
                chat_id TEXT NOT NULL, stage TEXT NOT NULL,
                occurred_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (chat_id, stage)
            );
            CREATE TABLE IF NOT EXISTS leads (
                id TEXT PRIMARY KEY, chat_id TEXT NOT NULL, name TEXT NOT NULL,
                contact_method TEXT NOT NULL, contact_detail TEXT NOT NULL, brief TEXT NOT NULL,
                alert_status TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        """)

        columns = {column[1] for column in db.execute("PRAGMA table_info(leads)")}
        if "email" in columns:
            db.execute("ALTER TABLE leads RENAME COLUMN email TO contact_detail")
        if "contact_method" not in columns:
            db.execute("ALTER TABLE leads ADD COLUMN contact_method TEXT NOT NULL DEFAULT 'email'")



def log_event(path, chat_id, stage):
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("INSERT OR IGNORE INTO chat_events(chat_id, stage) VALUES (?, ?)", (chat_id, stage))


def smtp_configured():
    return bool(os.environ.get("PROJECT_CHAT_SMTP_HOST") and os.environ.get("PROJECT_CHAT_SMTP_FROM"))


def save_lead(path, lead):
    fields = ("chat_id", "name", "contact_method", "contact_detail", "brief")
    identity = tuple(lead[key] for key in fields)
    with closing(sqlite3.connect(path)) as db, db:
        # Lock before inspecting state so concurrent submissions cannot both send.
        db.execute("BEGIN IMMEDIATE")
        row = db.execute(
            "SELECT chat_id, name, contact_method, contact_detail, brief, alert_status FROM leads WHERE id=?",
            (lead["id"],),
        ).fetchone()
        if row:
            if row[:5] != identity:
                raise ValueError("Submission ID already used.")
            if row[5] in ("sent", "pending"):
                return row[5]
            db.execute("UPDATE leads SET alert_status='pending' WHERE id=?", (lead["id"],))
        else:
            db.execute(
                "INSERT INTO leads(id, chat_id, name, contact_method, contact_detail, brief, alert_status) "
                "VALUES (?, ?, ?, ?, ?, ?, 'pending')",
                (lead["id"], *identity),
            )
    status = send_alert(lead)
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("UPDATE leads SET alert_status=? WHERE id=?", (status, lead["id"]))
        if status == "sent":
            db.executemany(
                "INSERT OR IGNORE INTO chat_events(chat_id, stage) VALUES (?, ?)",
                [(lead["chat_id"], "chat_start"), (lead["chat_id"], "enquiry")],
            )
    return status


def send_alert(lead):
    if not smtp_configured():
        return "not_configured"
    try:
        message = EmailMessage()
        message["From"] = os.environ["PROJECT_CHAT_SMTP_FROM"]
        message["To"] = RECIPIENT
        if lead["contact_method"] == "email":
            message["Reply-To"] = lead["contact_detail"]
        message["Message-ID"] = f"<project-chat-{lead['id']}@channelit.co.in>"
        message["Subject"] = "Channel IT chatbot quote request"
        message.set_content(
            f"Reference: {lead['id']}\nName: {lead['name']}\n"
            f"Preferred contact ({lead['contact_method']}): {lead['contact_detail']}\n\n{lead['brief']}"
        )
        port = int(os.environ.get("PROJECT_CHAT_SMTP_PORT", "587"))
        user = os.environ.get("PROJECT_CHAT_SMTP_USER")
        password = os.environ.get("PROJECT_CHAT_SMTP_PASSWORD")
        smtp = smtplib.SMTP(os.environ["PROJECT_CHAT_SMTP_HOST"], port, timeout=8)
        try:
            smtp.starttls(context=ssl.create_default_context())
            if user and password:
                smtp.login(user, password)
            smtp.send_message(message)
        finally:
            smtp.close()
        return "sent"
    except (OSError, ValueError, smtplib.SMTPException):
        return "failed"


def mark_outcome(path, lead_id, stage):
    with closing(sqlite3.connect(path)) as db, db:
        row = db.execute("SELECT chat_id FROM leads WHERE id=?", (lead_id,)).fetchone()
        if not row:
            raise ValueError("Unknown lead reference.")
        db.execute("INSERT OR IGNORE INTO chat_events(chat_id, stage) VALUES (?, ?)", (row[0], stage))


def recent_leads(path):
    with closing(sqlite3.connect(path)) as db:
        db.row_factory = sqlite3.Row
        return [dict(row) for row in db.execute(
            "SELECT id, name, contact_method, contact_detail, brief, alert_status, created_at FROM leads ORDER BY created_at DESC, rowid DESC LIMIT 50"
        )]


def report(path):
    with closing(sqlite3.connect(path)) as db:
        counts = dict(db.execute("SELECT stage, COUNT(*) FROM chat_events GROUP BY stage"))
        alerts = dict(db.execute("SELECT alert_status, COUNT(*) FROM leads GROUP BY alert_status"))
    return {
        "funnel": {stage: counts.get(stage, 0) for stage in
                   ("chat_start", "enquiry", "booking_click", "booked_call", "opportunity")},
        "alerts": alerts,
    }
