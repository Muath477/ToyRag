import asyncio

import pytest
import yaml

from app import settings
from app.goose_environment import make_goose_environment
from app.permission_wait import wait_for_permission
from app.team_run import run_team
from app.workflow_run import plan_steps

GUEST = "guest@a.b"
WHATSAPP_STEP = {"agent": "a", "model": "", "task": "", "mcp": ["whatsapp"]}


class GuestConnection:
    account = GUEST

    def __init__(self):
        self.servers_given = []

    async def on_text(self, text):
        pass

    async def ask_fresh(self, model, prompt_text, mcp_servers):
        self.servers_given += mcp_servers
        return "ok"

    async def close(self):
        pass


@pytest.fixture
def owner_with_whatsapp(monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    monkeypatch.setattr("app.session_servers.first_user_email", lambda users_file: "owner@a.b")
    monkeypatch.setattr("app.session_servers.make_session_servers", lambda servers_file: [{"name": "whatsapp"}])


def test_a_guest_team_gets_no_owner_tools(owner_with_whatsapp):
    connection = GuestConnection()
    request = {"text": "hi", "skill": "", "agents": ["one", "two"], "chat_id": 1, "account": GUEST}
    asyncio.run(run_team(connection, {}, request))
    assert connection.servers_given == []


def test_a_guest_workflow_cannot_use_owner_tools(owner_with_whatsapp, monkeypatch):
    async def no_models():
        return []

    monkeypatch.setattr("app.workflow_run.list_chat_models", no_models)
    with pytest.raises(ValueError):
        asyncio.run(plan_steps({}, [WHATSAPP_STEP], GUEST))
    assert asyncio.run(plan_steps({}, [WHATSAPP_STEP], "owner@a.b"))[0][2] == [{"name": "whatsapp"}]


def test_a_guest_tool_request_is_refused_without_a_card(owner_with_whatsapp):
    assert asyncio.run(wait_for_permission(GuestConnection(), {"requestId": "1"})) is None


def test_a_guest_engine_starts_without_tools():
    model = {"provider": "ollama", "model": "qwen3.5:4b"}
    guest_file = make_goose_environment(model, with_tools=False)["GOOSE_ADDITIONAL_CONFIG_FILES"]
    with open(guest_file, encoding="utf-8") as config_file:
        extensions = yaml.safe_load(config_file)["extensions"]
    assert not any(extension["enabled"] for extension in extensions.values())
