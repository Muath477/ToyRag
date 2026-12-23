import json
from pathlib import Path

import httpx
from fastapi.testclient import TestClient

from app import custom_providers, provider_catalog, settings
from app.main import app
from app.provider_catalog import key_headers, read_catalog
from app.provider_list import PROVIDERS


def test_openai_style_list_drops_non_chat_models_and_puts_newest_first():
    answer = {"data": [{"id": "gpt-old", "created": 1}, {"id": "text-embedding-3", "created": 9},
                       {"id": "gpt-new", "created": 5}, {"id": "whisper-1", "created": 3}]}
    assert read_catalog(answer) == [{"id": "gpt-new", "name": "gpt-new"}, {"id": "gpt-old", "name": "gpt-old"}]


def test_google_list_keeps_chat_models_without_prefix():
    answer = {"models": [
        {"name": "models/gemini-x", "displayName": "Gemini X", "supportedGenerationMethods": ["generateContent"]},
        {"name": "models/embed-y", "displayName": "Embed", "supportedGenerationMethods": ["embedContent"]},
    ]}
    assert read_catalog(answer) == [{"id": "gemini-x", "name": "Gemini X"}]


def test_anthropic_list_uses_display_name_and_keeps_order():
    answer = {"data": [{"id": "claude-b", "display_name": "Claude B"}, {"id": "claude-a", "display_name": "Claude A"}]}
    assert [model["name"] for model in read_catalog(answer)] == ["Claude B", "Claude A"]


def test_each_provider_gets_its_own_key_header():
    assert key_headers("bearer", "k") == {"Authorization": "Bearer k"}
    assert key_headers("google", "k") == {"x-goog-api-key": "k"}
    assert key_headers("anthropic", "k")["x-api-key"] == "k"


def fake_client(status_code, answer):
    class FakeClient:
        def __init__(self, timeout):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *problem):
            return False

        async def get(self, address, headers):
            return httpx.Response(status_code, json=answer)

    return FakeClient


def test_catalog_route_returns_models_and_explains_a_bad_key(monkeypatch):
    client = TestClient(app)
    monkeypatch.setattr(provider_catalog.httpx, "AsyncClient", fake_client(200, {"data": [{"id": "m-1"}]}))
    answer = client.post("/api/providers/openrouter/catalog", json={"key": ""})
    assert answer.json() == [{"id": "m-1", "name": "m-1"}]
    monkeypatch.setattr(provider_catalog.httpx, "AsyncClient", fake_client(401, {}))
    refused = client.post("/api/providers/openai/catalog", json={"key": "sk-bad"})
    assert refused.status_code == 400
    assert "المفتاح" in refused.json()["detail"]


def test_a_bad_key_answered_with_400_is_explained_too(monkeypatch):
    answer = {"error": {"message": "API key not valid. Please pass a valid API key."}}
    monkeypatch.setattr(provider_catalog.httpx, "AsyncClient", fake_client(400, answer))
    refused = TestClient(app).post("/api/providers/google/catalog", json={"key": "bad"})
    assert "رفضت المفتاح" in refused.json()["detail"]


def test_catalog_needs_a_key_except_for_openrouter():
    client = TestClient(app)
    assert client.post("/api/providers/anthropic/catalog", json={"key": ""}).status_code == 400


def test_every_provider_has_a_logo_and_a_key_name():
    for provider, details in PROVIDERS.items():
        assert Path(f"web/brand/providers/{provider}.svg").exists(), provider
        assert details["key_name"].isupper()


def test_new_provider_gets_a_goose_provider_file(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "GOOSE_PROVIDERS_FOLDER", str(tmp_path))
    custom_providers.write_custom_provider("toyrag_moonshot", "kimi-k2")
    custom_providers.write_custom_provider("openai", "gpt-a")
    saved = json.loads((tmp_path / "toyrag_moonshot.json").read_text())
    assert saved["base_url"] == "https://api.moonshot.ai/v1/chat/completions"
    assert saved["api_key_env"] == "MOONSHOT_API_KEY"
    assert saved["models"][0]["name"] == "kimi-k2"
    assert not (tmp_path / "openai.json").exists()
