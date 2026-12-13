import json

from fastapi.testclient import TestClient

from app import settings
from app.main import app
from tests.ollama_stub import run_ollama_stub


def test_ollama_state_shows_running_and_models(monkeypatch):
    tags = json.dumps({"models": [{"name": "qwen3.5:4b"}]}).encode()
    with run_ollama_stub(tags, 0) as ollama_url:
        monkeypatch.setattr(settings, "OLLAMA_URL", ollama_url)
        state = TestClient(app).get("/api/ollama").json()
    assert state["running"] is True
    assert state["models"] == [{"name": "qwen3.5:4b", "fits": True}]
    assert state["suggested"][0]["name"] == "qwen2.5:3b"


def test_ollama_state_when_not_running(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    state = TestClient(app).get("/api/ollama").json()
    assert state["running"] is False
    assert state["models"] == []


def test_pull_refuses_bad_name_and_reports_missing_ollama(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    client = TestClient(app)
    assert client.post("/api/ollama/pull", json={"name": "Bad Name;rm"}).status_code == 400
    lines = client.post("/api/ollama/pull", json={"name": "qwen3.5:4b"}).text.splitlines()
    assert json.loads(lines[-1])["error"] == "ما قدرت أوصل لـ Ollama"


def test_pull_refuses_model_too_big_for_the_laptop(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    answer = TestClient(app).post("/api/ollama/pull", json={"name": "qwen3.5:9b"})
    assert answer.status_code == 400
    assert "أكبر" in answer.json()["detail"]
