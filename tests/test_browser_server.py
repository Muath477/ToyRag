from fastapi.testclient import TestClient

from app import settings
from app.main import app


def test_browser_button_adds_the_browser_server(fake_goose, monkeypatch):
    monkeypatch.setattr(settings, "BROWSER_MCP_URL", "http://localhost:8931/mcp")
    client = TestClient(app)
    added = client.post("/api/mcp-servers/browser")
    assert added.json() == {"name": "browser", "url": "http://localhost:8931/mcp"}
    assert client.get("/api/mcp-servers").json() == [added.json()]


def test_browser_button_keeps_one_browser_server(fake_goose):
    client = TestClient(app)
    client.post("/api/mcp-servers/browser")
    client.post("/api/mcp-servers/browser")
    assert len(client.get("/api/mcp-servers").json()) == 1


def test_browser_button_with_bad_url_answers_400(fake_goose, monkeypatch):
    monkeypatch.setattr(settings, "BROWSER_MCP_URL", "localhost:8931")
    client = TestClient(app)
    answer = client.post("/api/mcp-servers/browser")
    assert answer.status_code == 400
    assert client.get("/api/mcp-servers").json() == []
