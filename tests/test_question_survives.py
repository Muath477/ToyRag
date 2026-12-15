import pytest
from fastapi.testclient import TestClient

from app import settings
from app import chat_request
from app.chat_history import list_chats, load_messages
from app.main import app


class SuddenStop(Exception):
    pass


def test_the_question_stays_when_the_reply_dies_unexpectedly(fake_goose, monkeypatch):
    async def blow_up(connection, model, request):
        raise SuddenStop("the model process vanished")

    monkeypatch.setattr(chat_request, "run_request", blow_up)
    monkeypatch.setattr("app.chat_connection.run_request", blow_up)
    client = TestClient(app)
    with pytest.raises(SuddenStop):
        with client.websocket_connect("/ws/chat") as socket:
            socket.send_json({"text": "وش أخبارك", "modelId": "openai/model-a"})
            socket.receive_json()
    chat_id = list_chats(settings.HISTORY_FILE, "")[0]["id"]
    saved = load_messages(settings.HISTORY_FILE, chat_id, "")
    assert [message["text"] for message in saved] == ["وش أخبارك"]
