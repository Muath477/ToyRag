import asyncio

from app.goose_chat import start_goose_chat


class ReplyCollector:
    def __init__(self):
        self.parts = []

    async def on_text(self, text):
        self.parts.append(text)

    async def on_tool(self, tool_update):
        self.parts.append(f"[{tool_update['title']}]")

    async def on_permission(self, permission_request):
        return "allow"


async def chat_once(model, text):
    chat = await start_goose_chat(model, [])
    collector = ReplyCollector()
    stop_reason = await chat.ask(text, collector)
    await chat.stop()
    return stop_reason, "".join(collector.parts)


def test_goose_streams_reply_for_chosen_model(fake_goose):
    model = {"provider": "ollama", "model": "qwen3.5:4b"}
    stop_reason, reply = asyncio.run(chat_once(model, "مرحبا"))
    assert stop_reason == "end_turn"
    assert reply == "qwen3.5:4b: مرحبا"


def test_goose_permission_answer_reaches_goose(fake_goose):
    model = {"provider": "ollama", "model": "qwen3.5:4b"}
    _, reply = asyncio.run(chat_once(model, "please use a tool"))
    assert reply == "[List files]allow"
