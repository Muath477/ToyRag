import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app import settings
from app.chat_history import list_chats, load_messages
from app.main import app
from tests.chat_reader import read_reply

ACCOUNT = {"email": "muath@example.com", "password": "secret-123"}
HELLO = {"text": "hello", "modelId": "openai/model-a"}


@pytest.fixture
def client(monkeypatch, fake_goose):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    client = TestClient(app)
    client.post("/api/auth/register", json=ACCOUNT)
    return client


def read_close_code(socket):
    with pytest.raises(WebSocketDisconnect) as closing:
        while True:
            socket.receive_json()
    return closing.value.code


def test_stranger_socket_opens_then_closes_with_4401(client):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        assert read_close_code(socket) == 4401


def test_message_after_logout_is_not_answered(client):
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json(HELLO)
        read_reply(socket)
        client.post("/api/auth/logout")
        socket.send_json({**HELLO, "text": "after logout"})
        assert read_close_code(socket) == 4401
    chats = list_chats(settings.HISTORY_FILE, ACCOUNT["email"])
    assert len(chats) == 1
    assert len(load_messages(settings.HISTORY_FILE, chats[0]["id"], ACCOUNT["email"])) == 2


def test_permission_answer_after_logout_is_refused(client):
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({**HELLO, "text": "please use a tool"})
        _, permission, _ = read_reply(socket)
        client.post("/api/auth/logout")
        answer = {"type": "permission_answer", "requestId": permission["requestId"], "optionId": "allow"}
        socket.send_json(answer)
        assert read_close_code(socket) == 4401
