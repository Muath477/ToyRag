from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

from app import auth_routes, settings, user_store
from app.main import app
from app.user_store import UserError, add_user

EMAIL = "victim@example.com"
CALLBACK = "/api/auth/google/callback?code=x&state=s"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    monkeypatch.setattr(auth_routes, "read_google_account", lambda code: ("سارة", EMAIL))
    client = TestClient(app)
    client.cookies.set(auth_routes.STATE_COOKIE, "s")
    return client


def test_google_does_not_enter_a_password_account(client):
    add_user(settings.USERS_FILE, "", EMAIL, "attacker-password")
    answer = client.get(CALLBACK, follow_redirects=False)
    assert answer.headers["location"] == "/login?error=google_password_account"
    assert client.get("/api/auth/me").status_code == 401


def test_google_account_can_come_back(client):
    for _ in range(2):
        answer = client.get(CALLBACK, follow_redirects=False)
        assert answer.headers["location"] == "/"
    assert client.get("/api/auth/me").json() == {"id": 1, "name": "سارة", "email": EMAIL}


def test_password_cannot_open_a_google_account(client):
    client.get(CALLBACK, follow_redirects=False)
    form = {"email": EMAIL, "password": "secret-123"}
    assert client.post("/api/auth/login", json=form).status_code == 401
    assert client.post("/api/auth/register", json=form).status_code == 409


def test_options_say_if_google_works(client, monkeypatch):
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "")
    assert client.get("/api/auth/options").json() == {"google": False}
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "id")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "secret")
    assert client.get("/api/auth/options").json() == {"google": True}


def test_registering_together_gives_one_account(client):
    def register(_):
        try:
            return add_user(settings.USERS_FILE, "", EMAIL, "secret-123")["email"]
        except UserError as problem:
            return str(problem)

    with ThreadPoolExecutor(4) as pool:
        answers = list(pool.map(register, range(4)))
    assert sorted(answers) == sorted([EMAIL] + ["هذا البريد مسجّل من قبل"] * 3)


def test_email_saved_during_registration_gives_409(client, monkeypatch):
    add_user(settings.USERS_FILE, "", EMAIL, "secret-123")
    monkeypatch.setattr(user_store, "find_user_row", lambda connection, email: None)
    answer = client.post("/api/auth/register", json={"email": EMAIL, "password": "secret-123"})
    assert answer.status_code == 409


def test_cookie_is_secure_on_https(client):
    form = {"email": "new@example.com", "password": "secret-123"}
    plain = client.post("/api/auth/register", json=form)
    assert "secure" not in plain.headers["set-cookie"].lower()
    encrypted = TestClient(app, base_url="https://testserver").post("/api/auth/login", json=form)
    assert "secure" in encrypted.headers["set-cookie"].lower()
