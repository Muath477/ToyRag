import os
import sys

import pytest

from app import settings

FAKE_GOOSE = f"{sys.executable} {os.path.join(os.path.dirname(__file__), 'fake_goose.py')}"


@pytest.fixture
def fake_goose(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "GOOSE_COMMAND", FAKE_GOOSE)
    monkeypatch.setattr(settings, "API_MODELS", "openai/model-a,openai/model-b")
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    monkeypatch.setattr(settings, "SKILLS_FOLDER", str(tmp_path))
    monkeypatch.setattr(settings, "AGENTS_FOLDER", str(tmp_path / "agents"))
    data_folder = tmp_path.parent / (tmp_path.name + "-data")
    monkeypatch.setattr(settings, "PLUGINS_FOLDER", str(data_folder / "plugins"))
    monkeypatch.setattr(settings, "HISTORY_FILE", str(data_folder / "chats.db"))
    monkeypatch.setattr(settings, "MCP_SERVERS_FILE", str(data_folder / "mcp-servers.json"))
    monkeypatch.setattr(settings, "MY_AGENTS_FOLDER", str(data_folder / "agents"))
    monkeypatch.setattr(settings, "WORKFLOWS_FOLDER", str(tmp_path / "workflows"))
    monkeypatch.setattr(settings, "MY_WORKFLOWS_FOLDER", str(data_folder / "workflows"))
    monkeypatch.setattr(settings, "WORK_FOLDER", str(tmp_path))
    return tmp_path
