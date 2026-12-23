import time

import pytest
from fastapi.testclient import TestClient

from app import settings
from app import chat_request
from app.chat_history import list_chats, load_messages
from app.main import app


class SuddenStop(Exception):
    pass


class Gone:
    async def send_json(self, message):
        raise RuntimeError("the page is closed")


def wait_for_saved_reply():
    for _ in range(100):
        chats = list_chats(settings.HISTORY_FILE, "")
        saved = load_messages(settings.HISTORY_FILE, chats[0]["id"], "") if chats else []
        if len(saved) == 2:
            return saved
        time.sleep(0.05)
    raise AssertionError("the reply was never saved")


def test_the_question_stays_when_the_reply_dies_unexpectedly(fake_goose, monkeypatch):
    async def blow_up(connection, model, request):
        raise SuddenStop("the model process vanished")

    monkeypatch.setattr(chat_request, "run_request", blow_up)
    monkeypatch.setattr("app.chat_connection.run_request", blow_up)
    client = TestClient(app)
    with pytest.raises(SuddenStop):
        with client.websocket_connect("/ws/chat") as socket:
            socket.send_json({"text": "وش أخبارك", "modelId": "openai/model-a"})
            saved = wait_for_saved_reply()
    assert [message["role"] for message in saved] == ["user", "assistant"]
    assert saved[0]["text"] == "وش أخبارك"
    assert "انقطع الرد" in saved[1]["text"]


def test_a_half_written_reply_is_kept_when_the_page_closes(fake_goose, monkeypatch):
    async def say_then_vanish(connection, model, request):
        await connection.on_text("بسم الله، الجواب هو")
        raise SuddenStop("the window closed")

    monkeypatch.setattr("app.chat_connection.run_request", say_then_vanish)
    client = TestClient(app)
    with pytest.raises(SuddenStop):
        with client.websocket_connect("/ws/chat") as socket:
            socket.send_json({"text": "اشرح لي", "modelId": "openai/model-a"})
            saved = wait_for_saved_reply()
    assert saved[1]["text"].startswith("بسم الله، الجواب هو")
    assert "انقطع الرد" in saved[1]["text"]


def test_a_silent_model_says_why_instead_of_an_empty_bubble(fake_goose, monkeypatch):
    async def say_nothing(connection, model, request):
        return

    monkeypatch.setattr("app.chat_connection.run_request", say_nothing)
    client = TestClient(app)
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "سل", "modelId": "openai/model-a"})
        seen = []
        while not seen or seen[-1].get("type") != "done":
            seen.append(socket.receive_json())
    trouble = [event for event in seen if event.get("type") == "error"]
    assert "ما رجّع ولا حرف" in trouble[0]["text"]
    chat_id = list_chats(settings.HISTORY_FILE, "")[0]["id"]
    saved = load_messages(settings.HISTORY_FILE, chat_id, "")
    assert saved[0]["text"] == "سل"
    assert "موديل أصغر" in saved[1]["text"]


def test_the_reply_finishes_even_after_the_reader_leaves(fake_goose, monkeypatch):
    async def stream_while_the_page_closes(connection, model, request):
        await connection.on_text("أول جزء ")
        connection.websocket = Gone()
        await connection.on_text("وبقية الجواب")

    monkeypatch.setattr("app.chat_connection.run_request", stream_while_the_page_closes)
    client = TestClient(app)
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "اشرح لي", "modelId": "openai/model-a"})
        saved = wait_for_saved_reply()
    assert saved[0]["text"] == "اشرح لي"
    assert saved[1]["text"] == "أول جزء وبقية الجواب"


def read_until_end(socket):
    seen = []
    while not seen or seen[-1]["type"] not in ("done", "error"):
        seen.append(socket.receive_json())
    return seen


def test_an_engine_error_is_shown_in_arabic(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "fail now", "modelId": "openai/model-a"})
        seen = read_until_end(socket)
    saved = wait_for_saved_reply()
    assert seen[-1]["type"] == "error" and "ذاكرة جهازك خلصت" in seen[-1]["text"]
    assert saved[1]["text"] == seen[-1]["text"]
    assert not any("llama-server" in str(event) for event in seen)


def test_an_answer_about_errors_is_never_replaced(fake_goose):
    question = "رمز 401 و rate limit و context window و connection refused"
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": question, "modelId": "openai/model-a"})
        seen = read_until_end(socket)
    assert seen[-1]["type"] == "done"
    chat_id = list_chats(settings.HISTORY_FILE, "")[0]["id"]
    assert load_messages(settings.HISTORY_FILE, chat_id, "")[1]["text"] == f"model-a: {question}"
