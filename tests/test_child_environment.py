import asyncio
import sys

from app import settings
from app.child_environment import hide_provider_key
from app.goose_environment import make_goose_environment
from app.mcp_client import make_server_environment
from app.session_servers import pick_session_servers
from app.hermes_environment import start_hermes_process

SECRETS = ("ANTHROPIC_API_KEY", "GOOGLE_CLIENT_SECRET", "GROQ_API_KEY", "MY_BANK_TOKEN")


def save_secrets(monkeypatch):
    for name in SECRETS + ("OPENAI_API_KEY",):
        monkeypatch.setenv(name, "secret")
    monkeypatch.setenv("HTTPS_PROXY", "http://proxy:3128")
    monkeypatch.setenv("SYSTEMROOT", "C:\\Windows")
    monkeypatch.setenv("OPENAI_HOST", "http://localhost:1234")


def test_goose_gets_only_the_chosen_key(monkeypatch):
    save_secrets(monkeypatch)
    environment = make_goose_environment({"provider": "openai", "model": "a"})
    assert environment["OPENAI_API_KEY"] == "secret"
    assert environment["OPENAI_HOST"] == "http://localhost:1234"
    assert not set(SECRETS) & set(environment)
    for name in ("PATH", "HTTPS_PROXY", "SYSTEMROOT"):
        assert name in environment


def test_a_local_or_google_model_gets_no_other_secret(monkeypatch):
    save_secrets(monkeypatch)
    for provider in ("ollama", "google"):
        environment = make_goose_environment({"provider": provider, "model": "a"})
        assert "OPENAI_API_KEY" not in environment
        assert not set(SECRETS) & set(environment)


def test_mcp_server_gets_its_own_values_only(monkeypatch):
    save_secrets(monkeypatch)
    monkeypatch.setenv("HOME", "/home/me")
    environment = make_server_environment({"WHATSAPP_MCP_DATA_DIR": "/data", "GROQ_API_KEY": "secret"})
    assert environment["WHATSAPP_MCP_DATA_DIR"] == "/data" and environment["HOME"] == "/home/me"
    assert not set(SECRETS) & set(environment)


def test_command_servers_do_not_see_the_model_key():
    command = {"name": "files", "command": "npx", "args": [], "env": []}
    address = {"name": "web", "url": "http://a", "headers": []}
    hidden = hide_provider_key([command, address], "openai")
    assert hidden[0]["env"] == [{"name": "OPENAI_API_KEY", "value": ""}]
    assert hidden[1] == address


async def read_hermes_environment():
    process = await start_hermes_process({"provider": "openai", "model": "a"})
    output, _ = await process.communicate()
    return output.decode()


def test_hermes_process_gets_no_secret(monkeypatch):
    save_secrets(monkeypatch)
    monkeypatch.setattr(settings, "HERMES_COMMAND", f"{sys.executable} -c 'import os; print(list(os.environ))'")
    names = asyncio.run(read_hermes_environment())
    assert "HERMES_HOME" in names and "PATH" in names
    assert not any(secret in names for secret in SECRETS + ("OPENAI_API_KEY",))


def test_tool_servers_are_for_the_owner(monkeypatch):
    servers = [{"name": "whatsapp"}, {"name": "github"}]
    monkeypatch.setattr("app.session_servers.make_session_servers", lambda servers_file: servers)
    monkeypatch.setattr("app.session_servers.first_user_email", lambda users_file: "owner@a.b")
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    assert pick_session_servers("owner@a.b") == servers
    assert pick_session_servers("other@a.b") == []
