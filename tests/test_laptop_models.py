import asyncio
import json

from app import settings
from app.laptop_models import LAPTOP_MODELS, billions_in_name
from app.model_choices import list_local_models, models_from_ollama_tags
from tests.ollama_stub import run_ollama_stub


def test_size_is_read_from_the_model_name():
    assert billions_in_name("qwen2.5:3b") == 3.0
    assert billions_in_name("qwen2.5:7b-instruct") == 7.0
    assert billions_in_name("hf.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF:Q4_K_M") == 1.5
    assert billions_in_name("nomic-embed-text") == 0.0
    assert billions_in_name("gemma4:e4b") == 4.0
    assert billions_in_name("mixtral:8x7b") == 56.0
    assert billions_in_name("gemma3:270m") == 0.27


def test_only_small_models_fit_the_laptop():
    assert billions_in_name("qwen3.5:4b") <= settings.LOCAL_MAX_BILLIONS
    assert billions_in_name("qwen2.5-coder:3b") <= settings.LOCAL_MAX_BILLIONS
    assert billions_in_name("qwen3.5:9b") > settings.LOCAL_MAX_BILLIONS
    assert billions_in_name("llama3.1:8b") > settings.LOCAL_MAX_BILLIONS


def test_every_suggested_model_fits():
    assert all(billions_in_name(model["name"]) <= settings.LOCAL_MAX_BILLIONS for model in LAPTOP_MODELS)


def test_model_names_still_listed_from_tags():
    tags = {"models": [{"name": "qwen3.5:9b"}, {"name": "qwen2.5:3b"}]}
    assert len(models_from_ollama_tags(tags)) == 2


def test_chat_menu_marks_models_too_big_for_the_laptop():
    tags = json.dumps({"models": [{"name": "qwen3.5:9b"}, {"name": "qwen2.5:3b"}]}).encode()
    with run_ollama_stub(tags, 0) as ollama_url:
        local_models = asyncio.run(list_local_models(ollama_url))
    assert [(model["model"], model["heavy"]) for model in local_models] == [("qwen3.5:9b", True), ("qwen2.5:3b", False)]
