from fastapi.testclient import TestClient

from app.main import app
from tests.test_plugin_library import make_zip

BUNDLE = {
    "kit/.claude-plugin/plugin.json": '{"name": "kit", "description": "Poster tools", "version": "1.2.0", "author": {"name": "Muath"}}',
    "kit/skills/poster/SKILL.md": "---\nname: poster\ndescription: Make posters\n---\nBig",
    "kit/commands/print.md": "---\ndescription: Print a poster\n---\nGo",
    "kit/agents/checker.md": "---\nname: checker\ndescription: Checks posters\n---\nLook",
    "kit/.mcp.json": '{"mcpServers": {"search": {"command": "x"}}}',
    "kit/README.md": "hello",
}


def upload(client, name, files):
    zip_bytes = make_zip(files)
    return client.post("/api/plugins", files={"plugin_file": (name, zip_bytes, "application/zip")})


def test_plugin_details_list_skills_commands_agents_and_mcp():
    client = TestClient(app)
    upload(client, "kit.zip", BUNDLE)
    part = client.get("/api/plugins/kit").json()["parts"][0]
    assert part["name"] == "kit"
    assert part["version"] == "1.2.0"
    assert part["author"] == "Muath"
    assert [skill["name"] for skill in part["skills"]] == ["poster"]
    assert part["commands"][0] == {"name": "print", "description": "Print a poster", "path": "kit/commands/print.md"}
    assert part["agents"][0]["description"] == "Checks posters"
    assert part["mcp"] == ["search"]


def test_folder_without_manifest_has_no_parts():
    client = TestClient(app)
    upload(client, "notes.zip", {"notes/README.md": "hi"})
    details = client.get("/api/plugins/notes").json()
    assert details["parts"] == []
    assert details["files"] == ["notes/README.md"]


def test_delete_plugin_removes_it():
    client = TestClient(app)
    upload(client, "kit.zip", BUNDLE)
    assert client.delete("/api/plugins/kit").json() == {"deleted": "kit"}
    assert client.get("/api/plugins").json() == []
    assert client.delete("/api/plugins/kit").status_code == 404
