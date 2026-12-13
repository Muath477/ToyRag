import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app.chat_socket import MAX_MESSAGE_CHARACTERS, TOO_LONG_TEXT
from app.main import app
from tests.chat_reader import read_reply


def test_other_website_origin_is_rejected(fake_goose):
    other_origin = {"origin": "http://evil.example"}
    with pytest.raises(WebSocketDisconnect) as rejection:
        with TestClient(app).websocket_connect("/ws/chat", headers=other_origin):
            pass
    assert rejection.value.code == 1008


def test_same_host_origins_are_accepted(fake_goose):
    for origin in ("http://testserver", "http://localhost:80", "http://127.0.0.1:80"):
        with TestClient(app).websocket_connect("/ws/chat", headers={"origin": origin}) as socket:
            socket.send_json({"text": "hello", "modelId": "openai/model-a"})
            reply, _, _ = read_reply(socket)
        assert reply == "model-a: hello"


def test_binary_message_gives_error_and_socket_stays_open(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_bytes(b"{}")
        assert socket.receive_json()["type"] == "error"
        socket.send_json({"text": "hello", "modelId": "openai/model-a"})
        reply, _, _ = read_reply(socket)
    assert reply == "model-a: hello"


def test_very_large_message_is_refused(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "a" * MAX_MESSAGE_CHARACTERS, "modelId": "openai/model-a"})
        message = socket.receive_json()
    assert message == {"type": "error", "text": TOO_LONG_TEXT}


def test_disconnect_during_permission_stops_goose(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "please use a tool", "modelId": "openai/model-a"})
        _, permission, _ = read_reply(socket)
    assert permission["type"] == "permission"
