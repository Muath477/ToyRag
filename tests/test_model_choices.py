import asyncio

from app import model_choices
from app.model_choices import find_model, list_api_models, list_local_models
from app.model_choices import models_from_ollama_tags
from tests.ollama_stub import run_ollama_stub


def test_ollama_tags_become_local_models():
    tags = {"models": [{"name": "qwen3.5:4b"}]}
    models = models_from_ollama_tags(tags)
    assert models[0]["id"] == "ollama/qwen3.5:4b"
    assert models[0]["provider"] == "ollama"
    assert models[0]["model"] == "qwen3.5:4b"
    assert models[0]["where"] == "local"
    assert len(models) == 1


def test_broken_ollama_tags_are_skipped():
    tags = {"models": [{"size": 1}, "text", {"name": "llama3"}]}
    models = models_from_ollama_tags(tags)
    assert [model["model"] for model in models] == ["llama3"]
    assert models_from_ollama_tags({"models": None}) == []
    assert models_from_ollama_tags(["not", "a", "dict"]) == []


def test_api_models_are_read_from_comma_list():
    models = list_api_models("openai/model-a, anthropic/model-b")
    assert [model["provider"] for model in models] == ["openai", "anthropic"]
    assert models[1]["model"] == "model-b"
    assert models[1]["where"] == "api"


def test_spaces_around_api_model_parts_are_removed():
    models = list_api_models(" openai / model-a ,  ")
    assert len(models) == 1
    assert models[0]["id"] == "openai/model-a"
    assert models[0]["provider"] == "openai"
    assert models[0]["model"] == "model-a"


def test_api_model_without_provider_is_skipped():
    assert list_api_models("model-a,") == []
    assert list_api_models("/model-a,openai/, ,") == []


def test_find_model_by_id():
    models = list_api_models("openai/model-a")
    assert find_model(models, "openai/model-a")["model"] == "model-a"
    assert find_model(models, "openai/other") is None


def test_offline_ollama_gives_no_models():
    assert asyncio.run(list_local_models("http://127.0.0.1:9")) == []


def test_invalid_ollama_url_gives_no_models():
    assert asyncio.run(list_local_models("http://bad host")) == []


def test_ollama_reply_that_is_not_json_gives_no_models():
    with run_ollama_stub(b"not json", 0) as ollama_url:
        assert asyncio.run(list_local_models(ollama_url)) == []


def test_slow_ollama_gives_no_models(monkeypatch):
    monkeypatch.setattr(model_choices, "OLLAMA_TIMEOUT_SECONDS", 0.2)
    with run_ollama_stub(b"{}", 2) as ollama_url:
        assert asyncio.run(list_local_models(ollama_url)) == []
