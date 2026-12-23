import json

from fastapi.testclient import TestClient

from app import settings
from app.main import app
from app.ollama_models import OLLAMA_DOWN_TEXT, make_progress_line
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
    assert json.loads(lines[-1])["error"] == OLLAMA_DOWN_TEXT


def test_pull_lets_him_choose_a_big_model(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    answer = TestClient(app).post("/api/ollama/pull", json={"name": "qwen3.5:9b"})
    assert answer.status_code == 200
    assert json.loads(answer.text.splitlines()[-1])["error"] == OLLAMA_DOWN_TEXT


def test_catalog_lists_many_local_models_with_sizes():
    catalog = TestClient(app).get("/api/ollama/catalog").json()
    names = [family["name"] for family in catalog]
    assert len(catalog) > 150
    assert {"qwen3.5", "llama3.2", "gemma3", "deepseek-r1", "command-r7b-arabic"} <= set(names)
    qwen = catalog[names.index("qwen3.5")]
    assert qwen["sizes"][2] == {"tag": "qwen3.5:4b", "size": "4b", "billions": 4.0}


def test_settings_marks_the_same_heavy_models_as_the_chat_menu(monkeypatch):
    tags = json.dumps({"models": [{"name": "llama3.1:latest", "details": {"parameter_size": "8.0B"}}]}).encode()
    with run_ollama_stub(tags, 0) as ollama_url:
        monkeypatch.setattr(settings, "OLLAMA_URL", ollama_url)
        client = TestClient(app)
        assert client.get("/api/ollama").json()["models"] == [{"name": "llama3.1:latest", "fits": False}]
        assert client.get("/api/models").json()[0]["heavy"] is True


def test_pull_accepts_names_with_capital_letters(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    for name in ("llama3.1:8b-instruct-q4_K_M", "hf.co/bartowski/Llama-3.2-3B-Instruct-GGUF:Q4_K_M"):
        assert TestClient(app).post("/api/ollama/pull", json={"name": name}).status_code == 200


def test_a_pull_error_line_is_arabic():
    line = json.loads(make_progress_line({"error": "pull model manifest: file does not exist"}))
    assert "ما لقيت موديل" in line["error"]
