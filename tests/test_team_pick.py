import sys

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


def test_read_team_command_reads_arabic_digits_and_spaces():
    assert read_team_command("@teams   agents  =  ٣   go") == (3, "go")
    assert read_team_command("@teams agents=2") == (2, "")


def test_read_team_command_has_no_upper_limit():
    assert read_team_command("@teams agents=500 go") == (500, "go")
    huge_text = "@teams agents=" + "9" * 5000 + " go"
    assert read_team_command(huge_text) == (sys.maxsize, "go")


def test_read_team_command_leaves_bad_sizes_as_plain_text():
    for user_text in ["@teams agents=-2 go", "@teams agents=abc go", "@teams agents=2.5 go"]:
        assert read_team_command(user_text) == (0, user_text)


def test_read_picked_names_keeps_known_names_in_order():
    reply_text = "1. poet\n2. stranger\n- finder.\npoet"
    assert read_picked_names(reply_text, CARDS, ["checker"]) == ["checker", "poet", "finder"]


def test_fill_by_shared_words_adds_closest_agents():
    picked = fill_by_shared_words([], CARDS, "please write a poem", 2)
    assert picked[0] == "poet"
    assert len(picked) == 2


def test_filler_words_do_not_choose_the_agent():
    namer = {"name": "namer", "category": "design", "description": "يختار أفضل اسم وش ما كان"}
    tutor = {"name": "tutor", "category": "coding", "description": "يعلمك البايثون"}
    assert fill_by_shared_words([], [namer, tutor], "وش أفضل طريقة أتعلم بايثون", 1) == ["tutor"]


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
