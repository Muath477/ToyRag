import json
import os

from fastapi.testclient import TestClient

from app import settings
from app.goose_environment import make_goose_environment
from app.main import app


def test_saved_key_is_never_sent_back_in_full():
    client = TestClient(app)
    answer = client.put("/api/providers/openai", json={"key": "sk-secret-1234", "models": "gpt-a, gpt-b"})
    assert answer.status_code == 200
    openai = client.get("/api/providers").json()[0]
    assert openai == {"id": "openai", "label": "OpenAI", "example": "gpt-4.1-mini", "saved": True,
                      "keyEnd": "1234", "models": ["gpt-a", "gpt-b"]}
    assert "sk-secret" not in client.get("/api/providers").text


def test_saved_models_show_in_model_list(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    monkeypatch.setattr(settings, "API_MODELS", "")
    client = TestClient(app)
    client.put("/api/providers/openrouter", json={"key": "or-key-5678", "models": "qwen/qwen3-coder"})
    models = client.get("/api/models").json()
    assert models == [{"id": "openrouter/qwen/qwen3-coder", "provider": "openrouter",
                       "model": "qwen/qwen3-coder", "where": "api"}]


def test_key_file_is_private_and_used_by_goose():
    TestClient(app).put("/api/providers/google", json={"key": "g-key-0000", "models": "gemini-x"})
    assert os.stat(settings.API_KEYS_FILE).st_mode & 0o077 == 0
    environment = make_goose_environment({"provider": "google", "model": "gemini-x"})
    assert environment["GOOGLE_API_KEY"] == "g-key-0000"


def test_empty_key_keeps_old_key_and_bad_input_is_refused():
    client = TestClient(app)
    client.put("/api/providers/openai", json={"key": "sk-old-9999", "models": "gpt-a"})
    client.put("/api/providers/openai", json={"key": "", "models": "gpt-c"})
    with open(settings.API_KEYS_FILE) as keys_file:
        assert json.load(keys_file)["openai"] == {"key": "sk-old-9999", "models": ["gpt-c"]}
    assert client.put("/api/providers/unknown", json={"key": "k", "models": "m"}).status_code == 400
    assert client.put("/api/providers/openai", json={"key": "k", "models": "bad name!"}).status_code == 400
    assert client.put("/api/providers/anthropic", json={"key": "", "models": "m"}).status_code == 400


def test_delete_provider_removes_key():
    client = TestClient(app)
    client.put("/api/providers/openai", json={"key": "sk-old-9999", "models": "gpt-a"})
    client.delete("/api/providers/openai")
    assert client.get("/api/providers").json()[0]["saved"] is False


def test_local_model_gets_a_bigger_context():
    environment = make_goose_environment({"provider": "ollama", "model": "qwen3.5:4b"})
    assert environment["GOOSE_INPUT_LIMIT"] == settings.OLLAMA_CONTEXT
    assert int(settings.OLLAMA_CONTEXT) >= 16384
