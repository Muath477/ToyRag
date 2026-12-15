from fastapi.testclient import TestClient

from app import settings
from app.chat_history import create_chat
from app.main import app

client = TestClient(app)


def test_post_from_other_site_is_blocked():
    response = client.post("/api/mcp-servers/browser", headers={"Origin": "http://evil.example"})
    assert response.status_code == 403


def test_delete_from_other_site_is_blocked():
    response = client.delete("/api/chats/1", headers={"Origin": "http://evil.example"})
    assert response.status_code == 403


def test_post_from_null_origin_is_blocked():
    response = client.post("/api/mcp-servers/browser", headers={"Origin": "null"})
    assert response.status_code == 403


def test_delete_from_same_site_is_allowed():
    chat = create_chat(settings.HISTORY_FILE, "", "old")
    response = client.delete(f"/api/chats/{chat['id']}", headers={"Origin": "http://testserver"})
    assert response.status_code == 200
    assert response.json() == {"deleted": chat["id"]}


def test_delete_without_origin_is_allowed():
    chat = create_chat(settings.HISTORY_FILE, "", "old")
    response = client.delete(f"/api/chats/{chat['id']}")
    assert response.status_code == 200


def test_get_from_other_site_is_allowed():
    response = client.get("/api/chats", headers={"Origin": "http://evil.example"})
    assert response.status_code == 200
