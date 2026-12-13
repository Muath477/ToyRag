from fastapi.testclient import TestClient

from app.main import app
from app.team_run import MAX_TEAM_SIZE, read_agent_names
from tests.chat_reader import read_reply
from tests.test_agent_library import write_agent


def write_team(fake_goose):
    folder = fake_goose / "agents" / "research"
    write_agent(folder, "finder", "tools: none\n", body="Find the facts.")
    write_agent(folder, "checker", "tools: none\n", body="Check the facts.")


def run_team_message(socket, text):
    message = {"text": text, "modelId": "openai/model-a", "agents": ["finder", "checker"]}
    socket.send_json(message)
    return read_reply(socket)


def test_team_answers_one_by_one_then_merges(fake_goose):
    write_team(fake_goose)
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        reply, _, events = run_team_message(socket, "hello")
    assert reply.index("— @finder —") < reply.index("— @checker —")
    assert reply.index("— @checker —") < reply.index("— الرد المجمّع —")
    merge_part = reply.split("— الرد المجمّع —")[1]
    assert '<answer agent="finder">' in merge_part
    assert "Find the facts." in merge_part
    assert "Check the facts." in merge_part
    saved = TestClient(app).get(f"/api/chats/{events[0]['chatId']}/messages").json()
    assert saved[0]["text"] == "@finder @checker hello"


def test_next_message_after_team_gets_history(fake_goose):
    write_team(fake_goose)
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        _, _, events = run_team_message(socket, "first question")
        chat_id = events[0]["chatId"]
        socket.send_json({"text": "next", "modelId": "openai/model-a", "chatId": chat_id})
        reply, _, _ = read_reply(socket)
    assert "first question" in reply
    assert reply.endswith("next")


def test_read_agent_names_drops_repeats_and_caps_size():
    names = ["a", "b", "a", "", "c", "d", "e", "f", "g"]
    assert read_agent_names({"agents": names}) == ["a", "b", "c", "d", "e"]
    assert len(read_agent_names({"agents": names})) == MAX_TEAM_SIZE


def test_read_agent_names_accepts_one_agent():
    assert read_agent_names({"agent": "finder"}) == ["finder"]
    assert read_agent_names({}) == []
