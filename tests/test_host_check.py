import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app import settings
from app.main import app
from app.origin_check import is_allowed_host

client = TestClient(app)


@pytest.mark.parametrize("host", ["localhost", "LOCALHOST:8000", "127.0.0.1:8041", "[::1]", "[::1]:8000"])
def test_local_hosts_are_allowed(host):
    assert is_allowed_host(host)
    assert client.get("/api/chats", headers={"Host": host}).status_code == 200


@pytest.mark.parametrize("host", ["evil.test:8000", "", "localhost.evil.test", "localhost/login?", "127.0.0.1@evil.test"])
def test_other_hosts_are_refused(host):
    answer = client.get("/api/chats", headers={"Host": host})
    assert answer.status_code == 403
    assert "TOYRAG_ALLOWED_HOSTS" in answer.json()["detail"]


def test_rebound_page_cannot_register():
    headers = {"Host": "evil.test:8000", "Origin": "http://evil.test:8000"}
    form = {"email": "a@example.com", "password": "secret-123"}
    assert client.post("/api/auth/register", json=form, headers=headers).status_code == 403


def test_rebound_page_cannot_open_the_chat_socket():
    headers = {"Host": "evil.test:8000", "Origin": "http://evil.test:8000"}
    with pytest.raises(WebSocketDisconnect) as refusal:
        with client.websocket_connect("/ws/chat", headers=headers):
            pass
    assert refusal.value.code == 1008


def test_owner_can_add_a_host(monkeypatch):
    monkeypatch.setattr(settings, "ALLOWED_HOSTS", "home.lan, Toyrag.Example")
    assert is_allowed_host("home.lan:8000")
    assert is_allowed_host("toyrag.example")
    assert not is_allowed_host("testserver")
