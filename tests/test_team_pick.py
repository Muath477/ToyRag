from fastapi.testclient import TestClient

from app.main import app
from app.team_pick import fill_by_shared_words, read_picked_names, read_team_command
from tests.chat_reader import read_reply
from tests.test_agent_library import write_agent

CARDS = [
    {"name": "finder", "category": "research", "description": "find facts"},
    {"name": "checker", "category": "research", "description": "check facts"},
    {"name": "poet", "category": "writing", "description": "write a poem"},
]


def test_read_team_command_takes_size_and_rest():
    assert read_team_command("@teams agents=3 plan a trip") == (3, "plan a trip")
    assert read_team_command("@Teams Agents = 12 go") == (12, "go")
    assert read_team_command("@team agents=0 go") == (1, "go")
    assert read_team_command("plan a trip") == (0, "plan a trip")


def test_read_picked_names_keeps_known_names_in_order():
    reply_text = "1. poet\n2. stranger\n- finder.\npoet"
    assert read_picked_names(reply_text, CARDS, ["checker"]) == ["checker", "poet", "finder"]


def test_fill_by_shared_words_adds_closest_agents():
    picked = fill_by_shared_words([], CARDS, "please write a poem", 2)
    assert picked[0] == "poet"
    assert len(picked) == 2


def test_teams_command_picks_agents_and_runs_them(fake_goose):
    folder = fake_goose / "agents" / "research"
    for name in ["checker", "finder", "poet"]:
        write_agent(folder, name, "tools: none\n", body=f"You are {name}.")
    message = {"text": "@teams agents=2 hello", "modelId": "openai/model-a", "agents": ["poet"]}
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json(message)
        reply, _, events = read_reply(socket)
    assert reply.startswith("الفريق: @poet، @checker")
    assert "— @poet —" in reply
    assert "— @checker —" in reply
    assert "— @finder —" not in reply
    assert "agents=2" not in reply
    saved = TestClient(app).get(f"/api/chats/{events[0]['chatId']}/messages").json()
    assert saved[0]["text"] == "@poet @teams agents=2 hello"
