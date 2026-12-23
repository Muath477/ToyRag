from fastapi.testclient import TestClient

from app import settings
from app.account_memory import remember_learned
from app.main import app
from tests.chat_reader import read_reply


def ask(socket, text, chat_id=None):
    socket.send_json({"text": text, "modelId": "openai/model-a", "chatId": chat_id})
    reply, _, events = read_reply(socket)
    return reply, (events[0]["chatId"] if events else chat_id)


def test_memory_is_saved_listed_and_deleted():
    client = TestClient(app)
    saved = client.post("/api/memories", json={"text": "  أحب الردود القصيرة  "}).json()
    assert saved["text"] == "أحب الردود القصيرة"
    assert client.get("/api/memories").json() == [saved]
    client.delete(f"/api/memories/{saved['id']}")
    assert client.get("/api/memories").json() == []


def test_all_memories_are_listed_and_asked_ones_come_first():
    client = TestClient(app)
    asked = client.post("/api/memories", json={"text": "حساسيتي من الفول السوداني"}).json()
    for number in range(45):
        remember_learned(settings.MEMORY_FILE, "", f"معلومة {number}")
    memories = client.get("/api/memories").json()
    assert len(memories) == 46
    assert memories[0] == asked


def test_deleting_a_missing_memory_says_so():
    answer = TestClient(app).delete("/api/memories/99")
    assert answer.status_code == 404
    assert "ما لقيت" in answer.json()["detail"]


def test_empty_memory_is_refused():
    assert TestClient(app).post("/api/memories", json={"text": "   "}).status_code == 400


def test_new_chat_knows_the_account(fake_goose):
    client = TestClient(app)
    client.post("/api/memories", json={"text": "اسمي معاذ"})
    client.post("/api/mcp-servers", json={"name": "github", "url": "https://example.com/mcp"})
    with client.websocket_connect("/ws/chat") as socket:
        first, chat_id = ask(socket, "hi show account")
        second, _ = ask(socket, "again show account", chat_id)
    assert "<account>" in first and "اسمي معاذ" in first and "github" in first
    assert "'واتس' means WhatsApp" in first
    assert "<account>" not in second


def test_older_chats_are_found(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        ask(socket, "اشتريت سيارة كامري موديل 2024")
        reply, _ = ask(socket, "وش قلت لك قبل عن كامري show account")
    assert "<sources>" in reply
    assert "[1] محادثة: اشتريت سيارة كامري" in reply
