import pytest
from fastapi.testclient import TestClient

from app import settings
from app.main import app
from app.mcp_servers import read_mcp_servers
from app.service_names import find_service


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "WHATSAPP_FOLDER", str(tmp_path / "whatsapp"))
    return TestClient(app)


@pytest.mark.parametrize("name", ["واتس", "الواتس", "الواتساب", "WhatsApp", "وتساب"])
def test_whatsapp_short_names(name):
    assert find_service(name)["kind"] == "whatsapp"


def test_sites_and_unknown_words():
    assert find_service("اليوتيوب")["site"] == "youtube.com"
    assert find_service("الانستا")["needsLogin"]
    assert find_service("https://example.com/page")["site"] == "example.com"
    assert find_service("الافكار ببعض")["kind"] == "unknown"


def test_public_site_adds_the_browser(client):
    answer = client.post("/api/connect", json={"name": "يوتيوب"}).json()
    assert answer["kind"] == "site"
    names = [server["name"] for server in read_mcp_servers(settings.MCP_SERVERS_FILE)]
    assert names == ["browser"]


def test_sign_in_site_adds_nothing(client):
    answer = client.post("/api/connect", json={"name": "انستقرام"}).json()
    assert answer["needsLogin"]
    assert read_mcp_servers(settings.MCP_SERVERS_FILE) == []


def test_learning_style_needs_a_linked_phone(client):
    answer = client.post("/api/whatsapp/learn", json={"modelId": "openai/model-a"})
    assert answer.status_code == 409


def test_auto_reply_checks_hours_and_link(client):
    assert client.post("/api/whatsapp/auto-reply", json={"enabled": True, "start_hour": 30}).status_code == 400
    answer = client.post("/api/whatsapp/auto-reply", json={"enabled": True, "start_hour": 22, "end_hour": 7})
    assert "اربط الواتساب أول" in answer.json()["text"]
