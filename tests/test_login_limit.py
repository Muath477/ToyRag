import pytest
from fastapi.testclient import TestClient

from app import login_limit
from app.main import app

EMAIL = "muath@example.com"
RIGHT = {"email": EMAIL, "password": "secret-123"}
WRONG = {"email": EMAIL, "password": "nope-nope"}


@pytest.fixture
def clock(monkeypatch):
    now = {"seconds": 1000.0}
    monkeypatch.setattr(login_limit, "login_tries", {})
    monkeypatch.setattr(login_limit, "read_clock", lambda: now["seconds"])
    return now


@pytest.fixture
def client(clock):
    client = TestClient(app)
    client.post("/api/auth/register", json=RIGHT)
    return client


def enter_wrong_password(client, times):
    return [client.post("/api/auth/login", json=WRONG).status_code for _ in range(times)]


def test_eleventh_try_is_refused(client):
    assert enter_wrong_password(client, 10) == [401] * 10
    answer = client.post("/api/auth/login", json={**RIGHT, "email": " MUATH@example.com "})
    assert answer.status_code == 429
    assert answer.json()["detail"] == login_limit.TOO_MANY_TEXT


def test_login_opens_again_after_five_minutes(client, clock):
    enter_wrong_password(client, 12)
    clock["seconds"] += login_limit.WINDOW_SECONDS + 1
    assert client.post("/api/auth/login", json=RIGHT).status_code == 200


def test_right_password_clears_the_count(client):
    enter_wrong_password(client, 9)
    assert client.post("/api/auth/login", json=RIGHT).status_code == 200
    assert enter_wrong_password(client, 10) == [401] * 10


def test_other_email_is_not_locked(client):
    enter_wrong_password(client, 10)
    other = {"email": "sara@example.com", "password": "nope-nope"}
    assert client.post("/api/auth/login", json=other).status_code == 401


def test_old_tries_are_forgotten(clock):
    login_limit.count_login_try("old@example.com")
    clock["seconds"] += login_limit.WINDOW_SECONDS + 1
    login_limit.count_login_try("new@example.com")
    assert list(login_limit.login_tries) == ["new@example.com"]
