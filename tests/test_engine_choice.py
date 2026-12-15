import pytest
from fastapi.testclient import TestClient

from app import settings
from app.engine_choice import EngineError, engine_state, read_engine, save_engine
from app.main import app


def test_goose_is_the_engine_until_another_is_saved():
    assert read_engine() == "goose"


def test_saved_engine_is_read_back():
    save_engine("hermes")
    assert read_engine() == "hermes"


def test_unknown_engine_is_refused():
    with pytest.raises(EngineError):
        save_engine("other")
    assert read_engine() == "goose"


def test_state_says_which_engines_are_installed(monkeypatch):
    monkeypatch.setattr(settings, "GOOSE_COMMAND", "python3")
    monkeypatch.setattr(settings, "HERMES_COMMAND", "/no/such/hermes-acp")
    assert engine_state()["installed"] == {"goose": True, "hermes": False}


def test_engine_page_saves_the_choice():
    client = TestClient(app)
    assert client.put("/api/engine", json={"engine": "hermes"}).json()["engine"] == "hermes"
    assert client.get("/api/engine").json()["engine"] == "hermes"


def test_engine_page_refuses_unknown_engine():
    response = TestClient(app).put("/api/engine", json={"engine": "other"})
    assert response.status_code == 400
