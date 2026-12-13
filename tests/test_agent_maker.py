from fastapi.testclient import TestClient

from app.main import app
from tests.chat_reader import read_reply
from tests.test_agent_library import write_agent

MY_AGENT = {
    "name": "trip-planner",
    "description": "يرتب رحلة",
    "tools": ["none"],
    "instructions": "Plan the trip day by day.",
}


def test_my_agent_is_saved_listed_and_used(fake_goose):
    client = TestClient(app)
    assert client.post("/api/agents", json=MY_AGENT).json() == {"name": "trip-planner"}
    cards = client.get("/api/agents").json()
    assert {"name": "trip-planner", "category": "mine"}.items() <= cards[0].items()
    assert client.get("/api/my-agents").json()[0]["instructions"] == "Plan the trip day by day."
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a", "agent": "trip-planner"})
        reply, _, _ = read_reply(socket)
    assert "Plan the trip day by day." in reply
    assert "Do not call any tool." in reply


def test_my_agent_cannot_take_a_built_in_name(fake_goose):
    write_agent(fake_goose / "agents" / "study", "trip-planner", "tools: none\n")
    response = TestClient(app).post("/api/agents", json=MY_AGENT)
    assert response.status_code == 400


def test_my_agent_form_is_checked(fake_goose):
    client = TestClient(app)
    assert client.post("/api/agents", json={**MY_AGENT, "name": "Bad Name"}).status_code == 400
    assert client.post("/api/agents", json={**MY_AGENT, "tools": ["rocket"]}).status_code == 400
    assert client.post("/api/agents", json={**MY_AGENT, "instructions": " "}).status_code == 400


def test_my_agent_can_be_deleted(fake_goose):
    client = TestClient(app)
    client.post("/api/agents", json=MY_AGENT)
    client.delete("/api/agents/trip-planner")
    assert client.get("/api/my-agents").json() == []


def test_dashes_in_description_keep_the_chosen_tools(fake_goose):
    client = TestClient(app)
    client.post("/api/agents", json={**MY_AGENT, "description": "قبل --- بعد"})
    my_agent = client.get("/api/my-agents").json()[0]
    assert my_agent["description"] == "قبل --- بعد"
    assert my_agent["tools"] == ["none"]
    assert my_agent["instructions"] == "Plan the trip day by day."


def test_none_or_any_cannot_mix_with_other_tools(fake_goose):
    client = TestClient(app)
    none_and_files = client.post("/api/agents", json={**MY_AGENT, "tools": ["none", "files"]})
    any_and_web = client.post("/api/agents", json={**MY_AGENT, "tools": ["any", "web"]})
    assert none_and_files.status_code == 400
    assert any_and_web.status_code == 400


def test_repeated_tools_are_saved_once(fake_goose):
    client = TestClient(app)
    client.post("/api/agents", json={**MY_AGENT, "tools": ["files", " files", "web"]})
    assert client.get("/api/my-agents").json()[0]["tools"] == ["files", "web"]
