import asyncio
import sys

import pytest

from app import settings
from app.goose_chat import GOOSE_MISSING, GooseChat, GooseError, open_session, start_goose_chat

QUIET_GOOSE = f"{sys.executable} -c 'import sys; sys.stdin.read()'"


class ReplyCollector:
    def __init__(self):
        self.parts = []

    async def on_text(self, text):
        self.parts.append(text)

    async def on_tool(self, tool_update):
        self.parts.append(f"[{tool_update['title']}]")

    async def on_permission(self, permission_request):
        return "allow"


class GooseOutput:
    def __init__(self, stdout):
        self.stdout = stdout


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


async def open_session_on_ended_goose():
    pipe = asyncio.subprocess.PIPE
    ended_goose = [sys.executable, "-c", "pass"]
    process = await asyncio.create_subprocess_exec(*ended_goose, stdin=pipe, stdout=pipe)
    await process.wait()
    await asyncio.sleep(0.1)
    await open_session(GooseChat(process), [])


def test_goose_that_ended_before_the_first_message_gives_goose_error():
    with pytest.raises(GooseError, match="goose could not start a chat session"):
        asyncio.run(open_session_on_ended_goose())


def test_missing_goose_command_gives_arabic_goose_error(monkeypatch):
    monkeypatch.setattr(settings, "GOOSE_COMMAND", "/no/such/goose-command")
    model = {"provider": "ollama", "model": "qwen3.5:4b"}
    with pytest.raises(GooseError) as problem:
        asyncio.run(start_goose_chat(model, []))
    assert str(problem.value) == GOOSE_MISSING


async def read_after_broken_line():
    goose_stdout = asyncio.StreamReader()
    goose_stdout.feed_data(b"{not json\n" + b'{"id": 1}\n')
    goose_stdout.feed_eof()
    return await GooseChat(GooseOutput(goose_stdout)).read_message()


def test_broken_json_line_from_goose_is_skipped():
    assert asyncio.run(read_after_broken_line()) == {"id": 1}


async def cancel_goose_start(started_processes):
    model = {"provider": "ollama", "model": "qwen3.5:4b"}
    start_task = asyncio.create_task(start_goose_chat(model, []))
    await asyncio.sleep(0.5)
    start_task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await start_task
    return started_processes[0].returncode


def test_cancelled_goose_start_ends_the_goose_process(monkeypatch):
    started_processes = []
    start_process = asyncio.create_subprocess_exec

    async def remember_process(*goose_command, **options):
        process = await start_process(*goose_command, **options)
        started_processes.append(process)
        return process

    monkeypatch.setattr(settings, "GOOSE_COMMAND", QUIET_GOOSE)
    monkeypatch.setattr(asyncio, "create_subprocess_exec", remember_process)
    assert asyncio.run(cancel_goose_start(started_processes)) is not None
