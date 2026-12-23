import asyncio

import pytest

from app import goose_chat, settings, turn_learning
from app.goose_chat import START_TOO_LONG, GooseError, start_goose_chat
from app.turn_learning import TurnLearning
from tests.test_goose_chat import QUIET_GOOSE

LOCAL = {"id": "ollama/a", "provider": "ollama", "model": "a"}
ONLINE = {"id": "openai/a", "provider": "openai", "model": "a"}


@pytest.fixture
def learned(monkeypatch):
    texts = []

    async def remember_text(model, account, user_text, reply_text):
        texts.append((model["id"], user_text))

    monkeypatch.setattr(turn_learning, "learn_quietly", remember_text)
    monkeypatch.setattr(turn_learning, "QUIET_SECONDS", 0.05)
    return texts


async def two_quick_messages(second_model):
    learning = TurnLearning()
    learning.start(LOCAL, "me", "one", "reply")
    learning.cancel("me")
    await asyncio.sleep(0.1)
    learning.start(second_model, "me", "two", "reply")
    await asyncio.sleep(0.15)


def test_learning_waits_for_quiet_and_keeps_the_first_message(learned):
    asyncio.run(two_quick_messages(LOCAL))
    assert learned == [("ollama/a", "one\n\ntwo")]


def test_words_said_to_a_local_model_never_reach_another_model(learned):
    asyncio.run(two_quick_messages(ONLINE))
    assert learned == [("openai/a", "two")]


def test_a_silent_engine_start_ends_with_an_arabic_reason(monkeypatch):
    monkeypatch.setattr(settings, "GOOSE_COMMAND", QUIET_GOOSE)
    monkeypatch.setattr(goose_chat, "START_WAIT_SECONDS", 0.3)
    with pytest.raises(GooseError, match=START_TOO_LONG):
        asyncio.run(start_goose_chat(LOCAL, []))
