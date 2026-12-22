from fastapi.testclient import TestClient

from app.main import app
from tests.chat_reader import read_reply


def test_stop_ends_the_turn_and_the_next_message_works(fake_goose):
    client = TestClient(app)
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "think for long", "modelId": "openai/model-a"})
        chat_id = socket.receive_json()["chatId"]
        assert socket.receive_json() == {"type": "text", "text": "half "}
        socket.send_json({"type": "stop"})
        assert socket.receive_json()["type"] == "stopped"
        socket.send_json({"text": "hello", "modelId": "openai/model-a", "chatId": chat_id})
        reply, last_message, _ = read_reply(socket)
    assert reply.endswith("hello") and last_message["type"] == "done"
    saved = client.get(f"/api/chats/{chat_id}/messages").json()
    assert saved[1]["text"] == "half\n\n— وقّفت الرد هنا."


def test_stop_works_while_a_permission_card_is_open(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "use a tool", "modelId": "openai/model-a"})
        _, card, _ = read_reply(socket)
        assert card["type"] == "permission"
        socket.send_json({"type": "stop"})
        assert socket.receive_json()["type"] == "stopped"


def test_stop_without_a_turn_does_nothing(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"type": "stop"})
        socket.send_json({"text": "hello", "modelId": "openai/model-a"})
        reply, _, _ = read_reply(socket)
    assert reply == "model-a: hello"
