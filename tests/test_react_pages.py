import os

from fastapi.testclient import TestClient

from app import settings
from app.main import app
from app.react_pages import REACT_MISSING_TEXT
from tests.conftest import FAKE_REACT_PAGE


def test_login_page_comes_from_react():
    answer = TestClient(app).get("/login")
    assert answer.status_code == 200
    assert FAKE_REACT_PAGE in answer.text


def test_any_app_path_gets_the_react_page():
    answer = TestClient(app).get("/app/anything/here")
    assert answer.status_code == 200
    assert FAKE_REACT_PAGE in answer.text


def test_missing_build_says_how_to_fix(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "FRONTEND_FOLDER", str(tmp_path / "nothing"))
    answer = TestClient(app).get("/login")
    assert answer.status_code == 503
    assert REACT_MISSING_TEXT in answer.text


def test_react_files_open_without_login(monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    answer = TestClient(app).get("/app/assets/missing.js", follow_redirects=False)
    assert answer.status_code == 404
    assert not os.path.isdir(os.path.join(settings.FRONTEND_FOLDER, "assets"))
