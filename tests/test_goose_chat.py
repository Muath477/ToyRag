import asyncio

from app import settings
from app.goose_chat import read_reply_text, start_goose_chat


def test_reply_text_is_read_from_message_chunk():
    update = {"sessionUpdate": "agent_message_chunk", "content": {"type": "text", "text": "hi"}}
    assert read_reply_text(update) == "hi"


def test_other_updates_have_no_reply_text():
    assert read_reply_text({"sessionUpdate": "tool_call", "title": "Run"}) == ""


async def chat_once(model, text):
    chat = await start_goose_chat(settings.GOOSE_COMMAND, model, settings.WORK_FOLDER)
    received = []

    async def collect(chunk):
        received.append(chunk)

    stop_reason = await chat.ask(text, collect)
    await chat.stop()
    return stop_reason, "".join(received)


def test_goose_streams_reply_for_chosen_model(fake_goose):
    model = {"provider": "ollama", "model": "qwen3.5:4b"}
    stop_reason, reply = asyncio.run(chat_once(model, "مرحبا"))
    assert stop_reason == "end_turn"
    assert reply == "qwen3.5:4b: مرحبا"
