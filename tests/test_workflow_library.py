import json

from fastapi.testclient import TestClient

from app.main import app
from tests.test_agent_library import write_agent


def make_flow(name, agents, servers=()):
    steps = [{"agent": agent, "model": "", "mcp": list(servers), "task": ""} for agent in agents]
    return {"name": name, "description": "وصف", "steps": steps}


def write_built_in_flow(fake_goose, workflow):
    folder = fake_goose / "workflows"
    folder.mkdir(exist_ok=True)
    (folder / f"{workflow['name']}.json").write_text(json.dumps(workflow), encoding="utf-8")


def test_my_workflow_is_saved_and_listed_after_built_in(fake_goose):
    write_agent(fake_goose / "agents" / "research", "finder", "tools: none\n")
    write_built_in_flow(fake_goose, make_flow("built", ["finder"]))
    client = TestClient(app)
    assert client.post("/api/workflows", json=make_flow("mine", ["finder"])).status_code == 200
    workflows = client.get("/api/workflows").json()
    names_and_owners = [(flow["name"], flow["mine"]) for flow in workflows]
    assert names_and_owners == [("built", False), ("mine", True)]


def test_workflow_form_is_checked(fake_goose):
    write_agent(fake_goose / "agents" / "research", "finder", "tools: none\n")
    write_built_in_flow(fake_goose, make_flow("built", ["finder"]))
    client = TestClient(app)
    assert client.post("/api/workflows", json=make_flow("built", ["finder"])).status_code == 400
    assert client.post("/api/workflows", json=make_flow("x y", ["finder"])).status_code == 400
    assert client.post("/api/workflows", json=make_flow("flow", [])).status_code == 400
    assert client.post("/api/workflows", json=make_flow("flow", ["ghost"])).status_code == 400
    missing_server = make_flow("flow", ["finder"], ["search"])
    assert client.post("/api/workflows", json=missing_server).status_code == 400


def test_workflow_takes_a_saved_mcp_server(fake_goose):
    write_agent(fake_goose / "agents" / "research", "finder", "tools: web\n")
    client = TestClient(app)
    client.post("/api/mcp-servers", json={"name": "search", "url": "https://example.com/mcp"})
    response = client.post("/api/workflows", json=make_flow("flow", ["finder"], ["search"]))
    assert response.status_code == 200


def test_only_my_workflow_can_be_deleted(fake_goose):
    write_agent(fake_goose / "agents" / "research", "finder", "tools: none\n")
    write_built_in_flow(fake_goose, make_flow("built", ["finder"]))
    client = TestClient(app)
    client.post("/api/workflows", json=make_flow("mine", ["finder"]))
    client.delete("/api/workflows/mine")
    client.delete("/api/workflows/built")
    assert [flow["name"] for flow in client.get("/api/workflows").json()] == ["built"]
