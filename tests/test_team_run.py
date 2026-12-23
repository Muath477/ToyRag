from fastapi.testclient import TestClient

from app.chat_connection import ChatConnection
from app.goose_chat import GooseError
from app.main import app
from app.chat_request import read_agent_names
from app.voice_rules import VOICE_RULES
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


def test_each_agent_and_the_merge_get_the_voice_rules(fake_goose, monkeypatch):
    write_team(fake_goose)
    prompts = []

    async def keep_prompt(connection, model, prompt_text, mcp_servers):
        prompts.append(prompt_text)
        return "answer"

    monkeypatch.setattr(ChatConnection, "ask_fresh", keep_prompt)
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        run_team_message(socket, "hello")
    assert len(prompts) == 3
    assert all(VOICE_RULES in prompt for prompt in prompts)


def make_finder_fail(monkeypatch):
    real_ask_fresh = ChatConnection.ask_fresh

    async def ask_fresh_or_fail(connection, model, prompt_text, mcp_servers):
        if "Find the facts." in prompt_text and "<answer" not in prompt_text:
            raise GooseError("goose stopped")
        return await real_ask_fresh(connection, model, prompt_text, mcp_servers)

    monkeypatch.setattr(ChatConnection, "ask_fresh", ask_fresh_or_fail)


def test_team_goes_on_when_one_agent_fails(fake_goose, monkeypatch):
    write_team(fake_goose)
    make_finder_fail(monkeypatch)
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        reply, last_message, _ = run_team_message(socket, "hello")
    assert last_message["type"] == "done"
    assert "تعذّر رد هذا الوكيل: goose stopped" in reply
    merge_part = reply.split("— الرد المجمّع —")[1]
    assert '<answer agent="finder">' not in merge_part
    assert '<answer agent="checker">' in merge_part


def test_team_sends_error_when_every_agent_fails(fake_goose, monkeypatch):
    write_team(fake_goose)

    async def always_fail(connection, model, prompt_text, mcp_servers):
        raise GooseError("goose stopped")

    monkeypatch.setattr(ChatConnection, "ask_fresh", always_fail)
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        reply, last_message, _ = run_team_message(socket, "hello")
    assert last_message == {"type": "error", "text": "ما قدر ولا وكيل في الفريق يرد"}
    assert "الرد المجمّع" not in reply


def test_next_message_after_team_gets_history(fake_goose):
    write_team(fake_goose)
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        _, _, events = run_team_message(socket, "first question")
        chat_id = events[0]["chatId"]
        socket.send_json({"text": "next", "modelId": "openai/model-a", "chatId": chat_id})
        reply, _, _ = read_reply(socket)
    assert "first question" in reply
    assert reply.endswith("next")


def test_read_agent_names_drops_repeats_and_keeps_all_others():
    names = ["a", "b", "a", "", "c", "d", "e", "f", "g"]
    assert read_agent_names({"agents": names}) == ["a", "b", "c", "d", "e", "f", "g"]


def test_read_agent_names_accepts_one_agent():
    assert read_agent_names({"agent": "finder"}) == ["finder"]
    assert read_agent_names({}) == []
