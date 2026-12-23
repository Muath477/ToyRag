import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app import settings
from app.main import app

ACCOUNT = {"name": "Muath", "email": "Muath@Example.com", "password": "secret-123"}


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    return TestClient(app)


def test_pages_send_stranger_to_login(client):
    answer = client.get("/plugins", follow_redirects=False)
    assert answer.status_code == 303
    assert answer.headers["location"] == "/login?next=/plugins"
    assert client.get("/api/plugins").status_code == 401
    assert client.get("/login").status_code == 200
    assert client.get("/static/styles/tokens.css").status_code == 200


def test_register_then_use_the_app(client):
    answer = client.post("/api/auth/register", json=ACCOUNT)
    assert answer.status_code == 200
    assert answer.json()["email"] == "muath@example.com"
    assert client.get("/api/plugins").status_code == 200
    assert client.get("/api/auth/me").json()["name"] == "Muath"
    assert client.get("/login", follow_redirects=False).status_code == 303


def test_login_with_wrong_password_fails(client):
    client.post("/api/auth/register", json=ACCOUNT)
    client.post("/api/auth/logout")
    wrong = client.post("/api/auth/login", json={"email": ACCOUNT["email"], "password": "nope-nope"})
    assert wrong.status_code == 401
    right = client.post("/api/auth/login", json={"email": "muath@example.com", "password": "secret-123"})
    assert right.status_code == 200


def test_logout_closes_the_session(client):
    client.post("/api/auth/register", json=ACCOUNT)
    client.post("/api/auth/logout")
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/plugins").status_code == 401


def test_same_email_cannot_register_twice(client):
    client.post("/api/auth/register", json=ACCOUNT)
    again = TestClient(app).post("/api/auth/register", json=ACCOUNT)
    assert again.status_code == 409


def test_short_password_is_refused(client):
    answer = client.post("/api/auth/register", json={**ACCOUNT, "password": "123"})
    assert answer.status_code == 400


def test_google_without_keys_goes_back_to_login(client):
    answer = client.get("/api/auth/google", follow_redirects=False)
    assert answer.headers["location"] == "/login?error=google_not_configured"
    back = client.get("/api/auth/google/callback?code=x&state=y", follow_redirects=False)
    assert back.headers["location"] == "/login?error=google_state"


def test_chat_socket_needs_login(client):
    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect("/ws/chat") as socket:
            socket.receive_text()
