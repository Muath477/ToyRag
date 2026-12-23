import time

from fastapi.testclient import TestClient

from app import permission_wait, settings
from app.chat_history import load_messages
from app.main import app
from app.running_turns import STILL_RUNNING_TEXT
from app.unfinished_turn import LEFT_PERMISSION_TEXT
from tests.chat_reader import read_reply
from tests.conftest import kill_processes, running_fake_goose

MODEL = "openai/model-a"


def ask(socket, text, chat_id=None):
    socket.send_json({"text": text, "modelId": MODEL, "chatId": chat_id})


def is_running(client, chat_id):
    return client.get(f"/api/chats/{chat_id}/running").json()["running"]


def wait_until_ended(client, chat_id):
    for _ in range(100):
        if not is_running(client, chat_id):
            return
        time.sleep(0.05)
    raise AssertionError("the chat never stopped running")


def test_a_running_chat_refuses_a_second_message_and_can_be_stopped(fake_goose):
    with TestClient(app) as client:
        with client.websocket_connect("/ws/chat") as first, client.websocket_connect("/ws/chat") as second:
            ask(first, "think for long")
            chat_id = first.receive_json()["chatId"]
            first.receive_json()
            assert is_running(client, chat_id)
            ask(second, "hello", chat_id)
            assert second.receive_json() == {"type": "error", "text": STILL_RUNNING_TEXT}
            second.send_json({"type": "stop", "chatId": chat_id})
            assert first.receive_json()["type"] == "stopped"
            wait_until_ended(client, chat_id)
        assert len(load_messages(settings.HISTORY_FILE, chat_id, "")) == 2


def test_running_of_a_missing_chat_is_404(fake_goose):
    assert TestClient(app).get("/api/chats/99/running").status_code == 404


def test_a_card_left_too_long_ends_the_reply(live_server, monkeypatch):
    monkeypatch.setattr(permission_wait, "AWAY_WAIT_SECONDS", 0.1)
    chat_id = live_server.leave_open_card()
    live_server.wait_until_ended(chat_id)
    assert load_messages(settings.HISTORY_FILE, chat_id, "")[1]["text"].endswith(LEFT_PERMISSION_TEXT)


def test_the_card_can_be_answered_after_coming_back(live_server):
    chat_id = live_server.leave_open_card()
    permission = live_server.read_running(chat_id)["permission"]
    assert permission["title"]
    live_server.answer(chat_id, permission["requestId"], "allow")
    live_server.wait_until_ended(chat_id)
    assert "allow" in load_messages(settings.HISTORY_FILE, chat_id, "")[1]["text"]


def test_the_older_tab_sees_what_the_other_tab_said(fake_goose):
    with TestClient(app) as client:
        with client.websocket_connect("/ws/chat") as first, client.websocket_connect("/ws/chat") as second:
            ask(first, "hello")
            chat_id = first.receive_json()["chatId"]
            read_reply(first)
            wait_until_ended(client, chat_id)
            ask(second, "my project is Nakhla", chat_id)
            read_reply(second)
            wait_until_ended(client, chat_id)
            ask(first, "show account", chat_id)
            assert "Nakhla" in read_reply(first)[0]


def test_a_dead_idle_engine_is_started_again(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        ask(socket, "hello")
        chat_id = socket.receive_json()["chatId"]
        read_reply(socket)
        kill_processes(running_fake_goose())
        time.sleep(0.3)
        ask(socket, "again", chat_id)
        reply, last_message, _ = read_reply(socket)
    assert last_message["type"] == "done" and reply.endswith("again")
