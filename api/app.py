"""API de leads da Drª Branding.

Recebe o formulário de contato do site, valida os dados e grava em SQLite.
Rodar: uvicorn api.app:app --reload
"""
import os
import sqlite3
from contextlib import closing
from datetime import datetime, timezone
from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

DB_PATH = os.getenv("LEADS_DB", "leads.db")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5500,https://qaialla.github.io").split(",")

app = FastAPI(title="Drª Branding — API de Leads", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["POST", "GET"], allow_headers=["Content-Type"])


class Lead(BaseModel):
    # Mesmas regras de js/validation.js: o servidor nunca confia só no navegador.
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    service: Literal["branding", "redes", "trafego", "site", "ia"]
    message: str = Field(default="", max_length=1000)


def connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            service TEXT NOT NULL,
            message TEXT,
            created_at TEXT NOT NULL
        )"""
    )
    return conn


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/api/leads", status_code=201)
def create_lead(lead: Lead) -> dict:
    created_at = datetime.now(timezone.utc).isoformat()
    with closing(connect()) as conn, conn:  # parâmetros "?" evitam SQL injection
        cur = conn.execute(
            "INSERT INTO leads (name, email, service, message, created_at) VALUES (?, ?, ?, ?, ?)",
            (lead.name.strip(), lead.email, lead.service, lead.message.strip(), created_at),
        )
    return {"id": cur.lastrowid, "created_at": created_at}
