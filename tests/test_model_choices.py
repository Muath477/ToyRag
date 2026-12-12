from app.model_choices import find_model, list_api_models, models_from_ollama_tags


def test_ollama_tags_become_local_models():
    tags = {"models": [{"name": "qwen3.5:4b"}]}
    models = models_from_ollama_tags(tags)
    assert models == [{"id": "ollama/qwen3.5:4b", "provider": "ollama", "model": "qwen3.5:4b", "where": "local"}]


def test_api_models_are_read_from_comma_list():
    models = list_api_models("openai/model-a, anthropic/model-b")
    assert [model["provider"] for model in models] == ["openai", "anthropic"]
    assert models[1]["model"] == "model-b"
    assert models[1]["where"] == "api"


def test_api_model_without_provider_is_skipped():
    assert list_api_models("model-a,") == []


def test_find_model_by_id():
    models = list_api_models("openai/model-a")
    assert find_model(models, "openai/model-a")["model"] == "model-a"
    assert find_model(models, "openai/other") is None
