import json
from concurrent.futures import ThreadPoolExecutor

import pytest

from app import save_json, settings
from app.api_keys import add_model, read_saved_keys
from app.provider_checks import ApiKeyError, pick_key


def break_the_disk(*arguments, **options):
    raise OSError("no space left on device")


def test_a_failed_save_keeps_the_old_keys(monkeypatch):
    add_model(settings.API_KEYS_FILE, "openai", "sk-old-9999", "gpt-a")
    with monkeypatch.context() as patch:
        patch.setattr(save_json.os, "replace", break_the_disk)
        with pytest.raises(ApiKeyError, match="المساحة"):
            add_model(settings.API_KEYS_FILE, "groq", "gsk-1234567", "llama")
    assert list(read_saved_keys(settings.API_KEYS_FILE)) == ["openai"]


def test_models_added_together_are_all_saved():
    names = [f"model-{number}" for number in range(30)]
    with ThreadPoolExecutor(8) as workers:
        list(workers.map(lambda name: add_model(settings.API_KEYS_FILE, "openai", "sk-1", name), names))
    with open(settings.API_KEYS_FILE, encoding="utf-8") as keys_file:
        assert sorted(json.load(keys_file)["openai"]["models"]) == sorted(names)


def test_an_arabic_key_is_refused_with_a_reason():
    with pytest.raises(ApiKeyError, match="إنجليزية"):
        pick_key({}, "المفتاح")
    with pytest.raises(ApiKeyError):
        pick_key({}, "sk-\ud83d")
