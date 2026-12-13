from fastapi.testclient import TestClient

from app.main import app
from tests.test_plugin_details import upload

BUNDLE = {
    "pack/posters/.claude-plugin/plugin.json": '{"name": "posters", "description": "Poster tools"}',
    "pack/posters/skills/poster/SKILL.md": "---\nname: poster\n---\nBig",
    "pack/notes/.claude-plugin/plugin.json": '{"name": "notes", "description": "Note tools"}',
    "pack/notes/README.md": "hi",
}


def test_each_part_shows_as_its_own_card():
    client = TestClient(app)
    upload(client, "pack.zip", BUNDLE)
    cards = client.get("/api/plugins").json()
    assert [card["title"] for card in cards] == ["notes", "posters"]
    assert cards[0]["part"] == "pack/notes"
    assert cards[0]["description"] == "Note tools"


def test_one_part_shows_only_its_own_files():
    client = TestClient(app)
    upload(client, "pack.zip", BUNDLE)
    details = client.get("/api/plugins/pack", params={"part": "pack/notes"}).json()
    assert [part["name"] for part in details["parts"]] == ["notes"]
    assert details["files"] == ["pack/notes/.claude-plugin/plugin.json", "pack/notes/README.md"]
    assert details["part"] == "pack/notes"
