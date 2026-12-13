from fastapi.testclient import TestClient

from app.main import app
from tests.test_plugin_details import BUNDLE, upload


def test_turned_off_plugin_hides_its_skills():
    client = TestClient(app)
    upload(client, "kit.zip", BUNDLE)
    assert "kit:poster" in [skill["name"] for skill in client.get("/api/skills").json()]
    answer = client.put("/api/plugins/kit/switch", json={"turnedOn": False})
    assert answer.json() == {"name": "kit", "turnedOn": False}
    assert "kit:poster" not in [skill["name"] for skill in client.get("/api/skills").json()]
    assert client.get("/api/plugins").json()[0]["turnedOn"] is False
    assert client.get("/api/plugins/kit").json()["turnedOn"] is False


def test_turning_plugin_back_on_shows_skills():
    client = TestClient(app)
    upload(client, "kit.zip", BUNDLE)
    client.put("/api/plugins/kit/switch", json={"turnedOn": False})
    client.put("/api/plugins/kit/switch", json={"turnedOn": True})
    assert "kit:poster" in [skill["name"] for skill in client.get("/api/skills").json()]


def test_switch_unknown_plugin_gives_not_found():
    client = TestClient(app)
    answer = client.put("/api/plugins/ghost/switch", json={"turnedOn": False})
    assert answer.status_code == 404


def test_plugin_details_show_change_time_and_keywords():
    client = TestClient(app)
    upload(client, "kit.zip", BUNDLE)
    details = client.get("/api/plugins/kit").json()
    assert details["changedAt"] > 0
    assert details["parts"][0]["keywords"] == []
