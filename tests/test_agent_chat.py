from fastapi.testclient import TestClient

from app.main import app
from tests.chat_reader import read_reply
from tests.test_agent_library import write_agent


def test_agent_instructions_reach_goose(fake_goose):
    agents_folder = fake_goose / "agents" / "coding"
    write_agent(agents_folder, "bug-finder", "tools: none\n", body="Find the root cause.")
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a", "agent": "bug-finder"})
        reply, _, _ = read_reply(socket)
    assert "Find the root cause." in reply
    assert "Do not call any tool." in reply
    assert reply.endswith("hello")


def test_agent_and_skill_work_together(fake_goose):
    write_agent(fake_goose / "agents" / "coding", "bug-finder", "", body="Find the root cause.")
    skill_folder = fake_goose / "poster"
    skill_folder.mkdir()
    skill_text = "---\nname: poster\ndescription: d\n---\nBig headline"
    (skill_folder / "SKILL.md").write_text(skill_text, encoding="utf-8")
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        message = {"text": "hello", "modelId": "openai/model-a", "agent": "bug-finder"}
        message["skill"] = "poster"
        socket.send_json(message)
        reply, _, events = read_reply(socket)
    assert reply.index("Find the root cause.") < reply.index("Big headline")
    saved = TestClient(app).get(f"/api/chats/{events[0]['chatId']}/messages").json()
    assert saved[0]["text"] == "@bug-finder /poster hello"


def test_unknown_agent_is_ignored(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a", "agent": "missing"})
        reply, _, _ = read_reply(socket)
    assert reply == "model-a: hello"


def test_agents_route_lists_built_in_and_plugin_agents(fake_goose):
    from tests.test_plugin_library import make_zip

    write_agent(fake_goose / "agents" / "coding", "bug-finder", "tools: none\n")
    agent_text = "---\nname: code-writer\ndescription: Write code\n---\nWrite it."
    zip_bytes = make_zip({"agents/code-writer.md": agent_text})
    client = TestClient(app)
    client.post("/api/plugins", files={"plugin_file": ("code.zip", zip_bytes, "application/zip")})
    names = [agent["name"] for agent in client.get("/api/agents").json()]
    assert names == ["bug-finder", "code:code-writer"]
