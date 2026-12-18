import importlib

import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("LEADS_DB", str(tmp_path / "test.db"))
    from api import app as app_module
    importlib.reload(app_module)  # relê LEADS_DB para usar o banco temporário
    return TestClient(app_module.app)


VALID = {"name": "Ana Souza", "email": "ana@exemplo.com", "service": "branding", "message": "Quero uma marca nova"}


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_cria_lead_valido(client):
    res = client.post("/api/leads", json=VALID)
    assert res.status_code == 201
    assert res.json()["id"] == 1


@pytest.mark.parametrize("campo,valor", [("email", "ana@"), ("service", "outro"), ("name", "A")])
def test_rejeita_lead_invalido(client, campo, valor):
    res = client.post("/api/leads", json={**VALID, campo: valor})
    assert res.status_code == 422
