import asyncio
import json
import os
import sys

import pytest

from app import hermes_models, settings
from app.engine_choice import save_engine
from app.goose_chat import HERMES_MISSING, GooseError, start_goose_chat
from app.hermes_environment import hermes_home

FAKE_HERMES = f"{sys.executable} {os.path.join(os.path.dirname(__file__), 'fake_hermes.py')}"
OPENAI_MODEL = {"provider": "openai", "model": "gpt-4.1-mini"}


class ReplyCollector:
    def __init__(self):
        self.parts = []

    async def on_text(self, text):
        self.parts.append(text)


async def chat_once(model, text):
    chat = await start_goose_chat(model, [])
    collector = ReplyCollector()
    await chat.ask(text, collector)
    await chat.stop()
    return "".join(collector.parts)


@pytest.fixture
def fake_hermes(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "HERMES_COMMAND", FAKE_HERMES)
    monkeypatch.setattr(settings, "WORK_FOLDER", str(tmp_path))
    save_engine("hermes")


def test_hermes_answers_when_it_is_the_chosen_engine(fake_hermes):
    assert asyncio.run(chat_once(OPENAI_MODEL, "مرحبا")) == "hermes gpt-4.1-mini: مرحبا"


def test_hermes_config_has_the_api_address_and_key(fake_hermes, monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test")
    asyncio.run(chat_once(OPENAI_MODEL, "hi"))
    with open(os.path.join(hermes_home(OPENAI_MODEL), "config.yaml"), encoding="utf-8") as config_file:
        config = json.load(config_file)
    assert config["model"]["base_url"] == "https://api.openai.com/v1"
    assert config["model"]["api_key"] == "sk-test"
    assert config["approvals"]["mode"] == "manual"
    assert config["security"]["allow_lazy_installs"] is False


def test_local_model_runs_on_its_64k_copy(fake_hermes, monkeypatch):
    async def make_copy(model_name):
        return f"{model_name}-hermes"
    monkeypatch.setattr(hermes_models, "make_long_context_model", make_copy)
    reply = asyncio.run(chat_once({"provider": "ollama", "model": "qwen2.5:3b"}, "hi"))
    assert reply == "hermes qwen2.5:3b-hermes: hi"


def test_hermes_refusing_the_model_gives_hermes_error(fake_hermes, monkeypatch):
    with pytest.raises(GooseError, match="hermes could not start a chat session"):
        asyncio.run(chat_once({"provider": "openai", "model": "tiny-model"}, "hi"))


def test_missing_hermes_command_gives_arabic_error(fake_hermes, monkeypatch):
    monkeypatch.setattr(settings, "HERMES_COMMAND", "/no/such/hermes-acp")
    with pytest.raises(GooseError) as problem:
        asyncio.run(chat_once(OPENAI_MODEL, "hi"))
    assert str(problem.value) == HERMES_MISSING
