import sqlite3

import pytest
from fastapi.testclient import TestClient

from app import settings
from app.chat_history import create_chat, give_old_chats, list_chats, load_messages, save_message
from app.chat_recall import find_related_messages
from app.main import app
from tests.chat_reader import read_reply

ALI = {"name": "Ali", "email": "ali@example.com", "password": "secret-123"}
SARA = {"name": "Sara", "email": "sara@example.com", "password": "secret-456"}


def signed_in_client(account):
    client = TestClient(app)
    client.post("/api/auth/register", json=account)
    return client


@pytest.fixture
def two_users(monkeypatch, fake_goose):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    return signed_in_client(ALI), signed_in_client(SARA)


def start_chat(client, text):
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": text, "modelId": "openai/model-a"})
        _, _, events = read_reply(socket)
    return events[0]["chatId"]


def test_other_user_cannot_see_or_delete_my_chat(two_users):
    ali, sara = two_users
    chat_id = start_chat(ali, "ali secret plan")
    assert sara.get("/api/chats").json() == []
    assert sara.get(f"/api/chats/{chat_id}/messages").status_code == 404
    assert sara.delete(f"/api/chats/{chat_id}").status_code == 404
    assert ali.get("/api/chats").json() == [{"id": chat_id, "title": "ali secret plan"}]
    assert len(ali.get(f"/api/chats/{chat_id}/messages").json()) == 2


def test_other_user_cannot_write_into_my_chat(two_users):
    ali, sara = two_users
    chat_id = start_chat(ali, "ali first words")
    with sara.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "sara words", "modelId": "openai/model-a", "chatId": chat_id})
        _, _, events = read_reply(socket)
    assert events[0]["chatId"] != chat_id
    texts = [message["text"] for message in ali.get(f"/api/chats/{chat_id}/messages").json()]
    assert "sara words" not in texts


def test_recall_only_searches_my_chats():
    ali_chat = create_chat(settings.HISTORY_FILE, ALI["email"], "mud wall")
    save_message(settings.HISTORY_FILE, ali_chat["id"], "user", "the mudwall sensor plan")
    sara_chat = create_chat(settings.HISTORY_FILE, SARA["email"], "hello")
    found = find_related_messages(settings.HISTORY_FILE, "mudwall sensor", sara_chat["id"], SARA["email"])
    assert found == []
    found = find_related_messages(settings.HISTORY_FILE, "mudwall sensor", 0, ALI["email"])
    assert found[0]["text"] == "the mudwall sensor plan"


def test_history_of_another_account_is_empty():
    chat = create_chat(settings.HISTORY_FILE, ALI["email"], "plan")
    save_message(settings.HISTORY_FILE, chat["id"], "user", "plan text")
    assert load_messages(settings.HISTORY_FILE, chat["id"], SARA["email"]) == []
    assert load_messages(settings.HISTORY_FILE, chat["id"], ALI["email"]) == [{"role": "user", "text": "plan text"}]


def test_old_chats_go_to_the_first_user():
    with sqlite3.connect(settings.HISTORY_FILE) as connection:
        connection.execute("CREATE TABLE chats (id INTEGER PRIMARY KEY, title TEXT, created_at REAL)")
        connection.execute("INSERT INTO chats (title, created_at) VALUES ('old chat', 0)")
    give_old_chats(settings.HISTORY_FILE, ALI["email"])
    assert list_chats(settings.HISTORY_FILE, ALI["email"]) == [{"id": 1, "title": "old chat"}]
    assert list_chats(settings.HISTORY_FILE, SARA["email"]) == []


def test_first_user_gets_old_chats_on_sign_in(monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    create_chat(settings.HISTORY_FILE, "", "chat from before accounts")
    ali = signed_in_client(ALI)
    sara = signed_in_client(SARA)
    assert [chat["title"] for chat in ali.get("/api/chats").json()] == ["chat from before accounts"]
    assert sara.get("/api/chats").json() == []


def test_sources_never_show_another_users_chat(two_users):
    ali, sara = two_users
    start_chat(ali, "my falcon is named saqr")
    with sara.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "falcon name i said before", "modelId": "openai/model-a"})
        _, _, events = read_reply(socket)
    assert [event["type"] for event in events] == ["chat"]
