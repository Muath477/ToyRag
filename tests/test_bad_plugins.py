import pytest
from fastapi.testclient import TestClient

from app.account_context import describe_library
from app.main import app
from tests.test_plugin_details import upload

GOOD_SKILL = "---\nname: poster\ndescription: Make posters\n---\nBig"
ALIAS_LINES = [f"l{number}: &l{number} [{', '.join([f'*l{number - 1}'] * 9)}]" for number in range(1, 9)]
ALIAS_BOMB = "l0: &l0 [x]\n" + "\n".join(ALIAS_LINES) + "\ndescription: *l8"
BAD_HEADERS = {
    "impossible date": "description: 2024-13-45",
    "deep list": "description: " + "[" * 5000,
    "very deep list": "description: " + "[" * 200_000,
    "alias bomb": ALIAS_BOMB,
    "half emoji": 'description: "\\uD83D"',
    "broken timestamp": "description: !!timestamp hello",
    "empty number": 'description: !!int ""',
}
BAD_MANIFESTS = {
    "deep json": "[" * 200_000,
    "half emoji": '{"name": "\\ud83d", "description": "\\ud83d", "keywords": ["\\ud83d"]}',
    "huge number": '{"version": ' + "9" * 5000 + "}",
    "a list": "[]",
}


def check_every_page_still_works(client):
    skills = client.get("/api/skills")
    plugins = client.get("/api/plugins")
    assert "good:poster" in [skill["name"] for skill in skills.json()]
    assert "good" in [plugin["name"] for plugin in plugins.json()]
    assert client.get("/api/agents").status_code == 200
    assert client.get("/api/plugins/bad").status_code == 200
    "\n".join(describe_library()).encode("utf-8")


@pytest.mark.parametrize("header", BAD_HEADERS.values(), ids=BAD_HEADERS.keys())
def test_bad_front_matter_breaks_only_itself(fake_goose, header):
    client = TestClient(app)
    upload(client, "good.zip", {"skills/poster/SKILL.md": GOOD_SKILL})
    text = f"---\nname: odd\n{header}\n---\nBody"
    upload(client, "bad.zip", {"skills/odd/SKILL.md": text, "agents/odd.md": text, "commands/odd.md": text})
    check_every_page_still_works(client)


@pytest.mark.parametrize("manifest", BAD_MANIFESTS.values(), ids=BAD_MANIFESTS.keys())
def test_bad_manifest_breaks_only_itself(fake_goose, manifest):
    client = TestClient(app)
    upload(client, "good.zip", {"skills/poster/SKILL.md": GOOD_SKILL})
    files = {f"{part}/.claude-plugin/plugin.json": manifest for part in ("one", "two")}
    upload(client, "bad.zip", {**files, "one/.mcp.json": manifest})
    check_every_page_still_works(client)


@pytest.mark.parametrize("servers", ["null", "[]", '"text"', "[1, 2]"])
def test_odd_mcp_list_shows_no_servers(servers):
    client = TestClient(app)
    files = {".claude-plugin/plugin.json": "{}", ".mcp.json": f'{{"mcpServers": {servers}}}'}
    upload(client, "kit.zip", files)
    assert client.get("/api/plugins/kit").json()["parts"][0]["mcp"] == []
