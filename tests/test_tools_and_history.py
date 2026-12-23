from fastapi.testclient import TestClient

from app import settings
from app.chat_history import create_chat, delete_chat, load_messages, save_message
from app.chat_prompt import write_earlier_messages
from app.main import app
from tests.chat_reader import read_reply


def test_permission_card_answer_reaches_goose(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "please use a tool", "modelId": "openai/model-a"})
        _, permission, events = read_reply(socket)
        answer = {"type": "permission_answer", "optionId": "reject"}
        socket.send_json({**answer, "requestId": permission["requestId"]})
        reply, last_message, _ = read_reply(socket)
    assert events[1] == {"type": "tool", "id": "t1", "title": "List files", "status": "pending"}
    assert permission["title"] == "List files"
    assert [option["id"] for option in permission["options"]] == ["allow", "reject"]
    assert reply == "reject"
    assert last_message["type"] == "done"


def test_chat_is_saved_and_listed(fake_goose):
    client = TestClient(app)
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "first question", "modelId": "openai/model-a"})
        _, _, events = read_reply(socket)
    chat_id = events[0]["chatId"]
    chats = client.get("/api/chats").json()
    assert [(chat["id"], chat["title"]) for chat in chats] == [(chat_id, "first question")]
    saved_messages = client.get(f"/api/chats/{chat_id}/messages").json()
    assert saved_messages == [
        {"role": "user", "text": "first question"},
        {"role": "assistant", "text": "model-a: first question"},
    ]
    client.delete(f"/api/chats/{chat_id}")
    assert client.get("/api/chats").json() == []


def test_mcp_server_is_added_and_sent_to_goose(fake_goose):
    client = TestClient(app)
    server = {"name": "files", "url": "http://localhost:3000/mcp"}
    saved = client.post("/api/mcp-servers", json=server)
    assert saved.json() == {"name": "files", "url": "http://localhost:3000/mcp"}
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "count servers", "modelId": "openai/model-a"})
        reply, _, _ = read_reply(socket)
    assert reply == "servers: 1"
    client.delete("/api/mcp-servers/files")
    assert client.get("/api/mcp-servers").json() == []


def test_bad_mcp_url_is_refused(fake_goose):
    client = TestClient(app)
    saved = client.post("/api/mcp-servers", json={"name": "files", "url": "file:///etc/passwd"})
    assert saved.status_code == 400


def test_old_permission_answer_does_not_approve_new_tool(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "please use a tool", "modelId": "openai/model-a"})
        _, permission, _ = read_reply(socket)
        socket.send_json({"type": "permission_answer", "requestId": "old", "optionId": "allow"})
        warning = socket.receive_json()
        socket.send_json({"type": "permission_answer", "requestId": permission["requestId"]})
        reply, _, _ = read_reply(socket)
    assert warning["type"] == "notice"
    assert reply == "cancelled"


def test_huge_chat_id_starts_a_new_chat(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        message = {"text": "hello", "modelId": "openai/model-a", "chatId": 2**70}
        socket.send_json(message)
        reply, last_message, _ = read_reply(socket)
    assert reply == "model-a: hello"
    assert last_message["type"] == "done"


def test_message_for_deleted_chat_is_not_saved():
    old_chat = create_chat(settings.HISTORY_FILE, "", "old")
    delete_chat(settings.HISTORY_FILE, old_chat["id"], "")
    save_message(settings.HISTORY_FILE, old_chat["id"], "user", "late reply")
    new_chat = create_chat(settings.HISTORY_FILE, "", "new")
    assert load_messages(settings.HISTORY_FILE, new_chat["id"], "") == []


def test_long_history_keeps_whole_messages():
    long_question = {"role": "user", "text": "q" * 8100}
    short_reply = {"role": "assistant", "text": "ok"}
    assert write_earlier_messages([long_question, short_reply]) == "Assistant: ok"
    transcript = write_earlier_messages([long_question])
    assert transcript == "User: " + "q" * 8000
