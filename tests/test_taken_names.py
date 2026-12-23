from fastapi.testclient import TestClient

from app import settings
from app.main import app
from tests.test_agent_library import write_agent
from tests.test_agent_maker import MY_AGENT
from tests.test_workflow_library import make_flow

TAKEN = {"detail": "عندك واحد بنفس الاسم. غيّر الاسم أو عدّل القديم."}


def check_name_is_protected(url, first_form, second_form):
    client = TestClient(app)
    assert client.post(url, json=first_form).status_code == 200
    refused = client.post(url, json=second_form)
    assert (refused.status_code, refused.json()) == (409, TAKEN)
    before = client.get(url.replace("/agents", "/my-agents")).json()
    assert client.post(url, json={**second_form, "replace": True}).status_code == 200
    after = client.get(url.replace("/agents", "/my-agents")).json()
    assert len(before) == len(after) == 1
    return before[0], after[0]


def test_agent_is_replaced_only_when_asked(fake_goose):
    before, after = check_name_is_protected("/api/agents", MY_AGENT, {**MY_AGENT, "instructions": "Second"})
    assert before["instructions"] == "Plan the trip day by day."
    assert after["instructions"] == "Second"


def test_workflow_is_replaced_only_when_asked(fake_goose):
    write_agent(fake_goose / "agents" / "research", "finder", "tools: none\n")
    first = make_flow("flow", ["finder"])
    before, after = check_name_is_protected("/api/workflows", first, {**first, "description": "ثاني"})
    assert (before["description"], after["description"]) == ("وصف", "ثاني")
    assert "replace" not in after


def test_mcp_server_is_replaced_only_when_asked():
    first = {"name": "notes", "url": "http://one.example/mcp"}
    second = {"name": "notes", "command": "npx other"}
    before, after = check_name_is_protected("/api/mcp-servers", first, second)
    assert before == first
    assert after == {"name": "notes", "command": "npx", "args": ["other"]}


def test_built_in_agent_name_stays_refused_with_replace(fake_goose):
    write_agent(fake_goose / "agents" / "study", "trip-planner", "tools: none\n")
    answer = TestClient(app).post("/api/agents", json={**MY_AGENT, "replace": True})
    assert answer.status_code == 400
    assert answer.json()["detail"] == "فيه وكيل جاهز بهذا الاسم. اختر اسم ثاني."


def test_broken_saved_file_does_not_hold_the_name(fake_goose, data_folder):
    (data_folder / "agents").mkdir()
    (data_folder / "agents" / "trip-planner.md").write_text("", encoding="utf-8")
    assert TestClient(app).post("/api/agents", json=MY_AGENT).status_code == 200


def test_broken_mcp_address_is_refused_in_arabic():
    client = TestClient(app)
    answer = client.post("/api/mcp-servers", json={"name": "files", "url": "http://["})
    assert (answer.status_code, answer.json()["detail"]) == (400, "الرابط لازم يبدأ بـ http:// أو https://")
    assert client.get("/api/mcp-servers").json() == []


def test_ready_browser_server_can_be_added_again():
    client = TestClient(app)
    client.post("/api/mcp-servers", json={"name": "browser", "url": "http://old.example/mcp"})
    assert client.post("/api/mcp-servers/browser").json()["url"] == settings.BROWSER_MCP_URL
