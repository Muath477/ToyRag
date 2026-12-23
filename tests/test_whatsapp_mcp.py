import pytest
from fastapi.testclient import TestClient

from app import settings, whatsapp_routes
from app.main import app
from app.whatsapp_store import add_report_entry, load_mcp_token, load_whatsapp_settings


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "WHATSAPP_FOLDER", str(tmp_path / "whatsapp"))
    monkeypatch.setattr(settings, "MCP_SERVERS_FILE", str(tmp_path / "mcp.json"))
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    return TestClient(app)


def send(client, method, params=None, token=None):
    message = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}}
    return client.post(f"/mcp/whatsapp/{token or load_mcp_token()}", json=message)


def call(client, name, arguments=None):
    answer = send(client, "tools/call", {"name": name, "arguments": arguments or {}})
    return answer.json()["result"]


def test_wrong_token_is_refused(client):
    assert send(client, "tools/list", token="x" * 32).status_code == 404


def test_server_lists_whatsapp_tools(client):
    started = send(client, "initialize", {"protocolVersion": "2025-03-26"}).json()["result"]
    assert started["capabilities"] == {"tools": {}}
    names = [tool["name"] for tool in send(client, "tools/list").json()["result"]["tools"]]
    assert names == [
        "connect_whatsapp", "disconnect_whatsapp", "learn_whatsapp_style", "set_whatsapp_auto_reply",
        "send_whatsapp_message", "read_whatsapp_chat", "post_whatsapp_status", "show_whatsapp_report",
    ]


def test_notification_gets_no_answer(client):
    message = {"jsonrpc": "2.0", "method": "notifications/initialized"}
    assert client.post(f"/mcp/whatsapp/{load_mcp_token()}", json=message).status_code == 202


def test_settings_tool_saves_hours(client):
    result = call(client, "set_whatsapp_auto_reply", {"start_hour": 23, "end_hour": 6, "instructions": "قل إني بالدوام"})
    assert not result["isError"]
    assert "من 11 مساءً إلى 6 صباحاً" in result["content"][0]["text"]
    assert load_whatsapp_settings()["instructions"] == "قل إني بالدوام"


def test_settings_tool_refuses_bad_hour(client):
    result = call(client, "set_whatsapp_auto_reply", {"start_hour": 30})
    assert result["isError"]
    assert load_whatsapp_settings()["start_hour"] == 22


def test_turning_on_needs_a_linked_phone(client):
    result = call(client, "set_whatsapp_auto_reply", {"enabled": True})
    assert "اربط الواتساب أول" in result["content"][0]["text"]
    assert not load_whatsapp_settings()["enabled"]


def test_report_tool_shows_replies(client):
    assert "ما رد على أحد" in call(client, "show_whatsapp_report")["content"][0]["text"]
    entry = {"time": "2026-12-13T20:00:00Z", "chat_name": "سارة", "their_message": "وينك", "reply": "دقايق", "sent": True}
    add_report_entry(entry)
    assert "سارة | وينك ← دقايق (انرسل)" in call(client, "show_whatsapp_report")["content"][0]["text"]


def test_whatsapp_server_is_added_from_mcp_page(client, monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", False)
    saved = client.post("/api/mcp-servers/whatsapp").json()
    assert saved["name"] == "whatsapp"
    assert saved["url"].endswith("/mcp/whatsapp/" + load_mcp_token())


def test_chat_link_adds_tools_and_opens_whatsapp(client, monkeypatch):
    opened = []

    async def fake_open():
        opened.append(True)

    monkeypatch.setattr(settings, "LOGIN_ON", False)
    monkeypatch.setattr(whatsapp_routes, "open_whatsapp", fake_open)
    first = client.post("/api/whatsapp/connect").json()
    second = client.post("/api/whatsapp/connect").json()
    assert first["tools_added"] and not second["tools_added"]
    assert opened == [True, True]
    assert client.get("/api/mcp-servers").json()[0]["name"] == "whatsapp"
