import pytest
from fastapi.testclient import TestClient

from app import settings
from app.main import app
from app.owner_gate import OWNER_ONLY_TEXT

OWNER_ONLY_CALLS = [
    ("GET", "/api/whatsapp"),
    ("GET", "/api/whatsapp/messages"),
    ("POST", "/api/whatsapp/send"),
    ("GET", "/api/mcp-servers"),
    ("POST", "/api/mcp-servers"),
    ("DELETE", "/api/mcp-servers/github"),
    ("POST", "/api/plugins"),
    ("PUT", "/api/plugins/kit/switch"),
    ("DELETE", "/api/providers/openai"),
    ("PUT", "/api/engine"),
    ("POST", "/api/ollama/pull"),
]
SHARED_READS = ["/api/plugins", "/api/providers", "/api/engine", "/api/chats"]


def register(email):
    client = TestClient(app)
    client.post("/api/auth/register", json={"email": email, "password": "secret-123"})
    return client


@pytest.fixture
def owner_and_guest(monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    return register("owner@example.com"), register("guest@example.com")


@pytest.mark.parametrize("method, path", OWNER_ONLY_CALLS)
def test_guest_is_refused(owner_and_guest, method, path):
    _, guest = owner_and_guest
    answer = guest.request(method, path)
    assert answer.status_code == 403
    assert answer.json() == {"detail": OWNER_ONLY_TEXT}


@pytest.mark.parametrize("method, path", OWNER_ONLY_CALLS)
def test_stranger_is_asked_to_sign_in(owner_and_guest, method, path):
    assert TestClient(app).request(method, path).status_code == 401


def test_guest_still_reads_shared_lists(owner_and_guest):
    _, guest = owner_and_guest
    assert [guest.get(path).status_code for path in SHARED_READS] == [200] * len(SHARED_READS)


def test_owner_changes_settings(owner_and_guest):
    owner, _ = owner_and_guest
    assert owner.get("/api/mcp-servers").status_code == 200
    assert owner.put("/api/engine", json={"engine": "goose"}).status_code == 200


def test_no_owner_rule_when_login_is_off(owner_and_guest, monkeypatch):
    _, guest = owner_and_guest
    monkeypatch.setattr(settings, "LOGIN_ON", False)
    assert guest.get("/api/mcp-servers").status_code == 200
