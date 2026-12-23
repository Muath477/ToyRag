import socket

import pytest
from fastapi.testclient import TestClient

from app import mcp_page, settings
from app.main import app
from app.mcp_servers import add_mcp_command, add_mcp_server


def link_whatsapp(monkeypatch, linked):
    monkeypatch.setattr(mcp_page, "read_login_state", lambda: {"connected": linked})


def test_laptop_users_get_the_browser_command(monkeypatch):
    monkeypatch.setattr(settings, "BROWSER_MCP_URL", "http://localhost:9000/mcp")
    page = TestClient(app).get("/api/mcp-servers/page").json()
    assert page["browserCommand"] == "npx @playwright/mcp@latest --port 9000"


@pytest.mark.parametrize("address", ["http://browser:8931/mcp", "http://[", "http://localhost:x/mcp"])
def test_no_command_when_the_browser_runs_elsewhere_or_the_address_is_broken(monkeypatch, address):
    monkeypatch.setattr(settings, "BROWSER_MCP_URL", address)
    assert TestClient(app).get("/api/mcp-servers/page").json()["browserCommand"] == ""


@pytest.mark.parametrize("linked", [True, False])
def test_page_says_if_whatsapp_is_linked(monkeypatch, linked):
    link_whatsapp(monkeypatch, linked)
    assert TestClient(app).get("/api/mcp-servers/page").json()["whatsappLinked"] is linked


def test_states_tell_a_running_server_from_a_dead_one(monkeypatch):
    link_whatsapp(monkeypatch, False)
    with socket.create_server(("127.0.0.1", 0)) as running:
        port = running.getsockname()[1]
        add_mcp_server(settings.MCP_SERVERS_FILE, "live", f"http://127.0.0.1:{port}/mcp")
        add_mcp_server(settings.MCP_SERVERS_FILE, "dead", "http://127.0.0.1:1/mcp")
        add_mcp_server(settings.MCP_SERVERS_FILE, "strange", "http://127.0.0.1:99999/mcp")
        add_mcp_server(settings.MCP_SERVERS_FILE, "whatsapp", f"http://127.0.0.1:{port}/w")
        add_mcp_command(settings.MCP_SERVERS_FILE, "files", "npx files")
        states = TestClient(app).get("/api/mcp-servers/states").json()
    assert states == {"live": "up", "dead": "down", "strange": "down", "whatsapp": "unlinked", "files": "command"}
