from fastapi.testclient import TestClient

from app import settings
from app.main import app
from app.workflow_run import NO_QUESTIONS, read_workflow_command
from tests.chat_reader import read_reply
from tests.test_agent_library import write_agent


def save_two_step_flow(fake_goose, first_servers, second_model):
    folder = fake_goose / "agents" / "research"
    write_agent(folder, "finder", "tools: none\n", body="Find the facts.")
    write_agent(folder, "writer", "tools: none\n", body="Write the report.")
    steps = [
        {"agent": "finder", "model": "", "mcp": first_servers, "task": "find"},
        {"agent": "writer", "model": second_model, "mcp": [], "task": "write"},
    ]
    workflow = {"name": "report", "description": "d", "steps": steps}
    assert TestClient(app).post("/api/workflows", json=workflow).status_code == 200


def send_text(text):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": text, "modelId": "openai/model-a"})
        return read_reply(socket)


def test_read_workflow_command():
    assert read_workflow_command("#report about tea") == ("report", "about tea")
    assert read_workflow_command("#report") == ("report", "")
    assert read_workflow_command("about #report") == ("", "about #report")


def test_each_step_gets_its_model_and_the_previous_result(fake_goose):
    save_two_step_flow(fake_goose, [], "openai/model-b")
    reply, _, events = send_text("#report tea")
    assert "— 1. @finder · openai/model-a —" in reply
    second_step = reply.split("— 2. @writer · openai/model-b —")[1]
    assert second_step.startswith("\nmodel-b: ")
    assert "<previous_step_result>\nmodel-a: " in second_step
    assert "Your part in this workflow: write" in second_step
    assert reply.count(NO_QUESTIONS) >= 2
    assert NO_QUESTIONS in second_step
    saved = TestClient(app).get(f"/api/chats/{events[0]['chatId']}/messages").json()
    assert saved[0]["text"] == "#report tea"


def test_each_step_gets_only_its_mcp_servers(fake_goose):
    client = TestClient(app)
    for name in ["one", "two"]:
        client.post("/api/mcp-servers", json={"name": name, "url": f"https://{name}.example.com"})
    save_two_step_flow(fake_goose, ["one"], "")
    reply, _, _ = send_text("#report count servers")
    first_step = reply.split("— 2.")[0]
    assert "servers: 1" in first_step
    assert reply.endswith("servers: 0")


def test_unknown_workflow_shows_an_error(fake_goose):
    _, last_message, _ = send_text("#missing tea")
    assert last_message == {"type": "error", "text": "الورك فلو غير موجود: missing"}


def test_empty_request_does_not_run_the_steps(fake_goose):
    save_two_step_flow(fake_goose, [], "")
    reply, last_message, _ = send_text("#report")
    assert reply == ""
    assert last_message == {"type": "error", "text": "اكتب طلبك بعد #report"}


def test_missing_step_model_stops_before_any_step(fake_goose, monkeypatch):
    save_two_step_flow(fake_goose, [], "openai/model-b")
    monkeypatch.setattr(settings, "API_MODELS", "openai/model-a")
    reply, last_message, _ = send_text("#report tea")
    assert reply == ""
    assert last_message == {"type": "error", "text": "الموديل غير موجود: openai/model-b"}
