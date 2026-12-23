import os
import signal
import sys
import time

import pytest

from app import settings

pytest_plugins = ["tests.live_server"]

FAKE_GOOSE_FILE = os.path.join(os.path.dirname(__file__), "fake_goose.py")
FAKE_GOOSE = f"{sys.executable} {FAKE_GOOSE_FILE}"
PROCESS_WAIT_SECONDS = 2
FAKE_REACT_PAGE = "<div id=\"root\"></div>"


def is_my_fake_goose(process_id):
    try:
        with open(f"/proc/{process_id}/cmdline", "rb") as cmdline_file:
            cmdline = cmdline_file.read()
        with open(f"/proc/{process_id}/status") as status_file:
            status = status_file.read()
    except OSError:
        return False
    return b"fake_goose.py" in cmdline and f"PPid:\t{os.getpid()}\n" in status


def running_fake_goose():
    if not os.path.isdir("/proc"):
        return []
    process_ids = [name for name in os.listdir("/proc") if name.isdigit()]
    return [int(name) for name in process_ids if is_my_fake_goose(name)]


def wait_for_fake_goose_to_end():
    deadline = time.monotonic() + PROCESS_WAIT_SECONDS
    while running_fake_goose() and time.monotonic() < deadline:
        time.sleep(0.05)
    return running_fake_goose()


def kill_processes(process_ids):
    for process_id in process_ids:
        try:
            os.kill(process_id, signal.SIGKILL)
            os.waitpid(process_id, 0)
        except OSError:
            pass


@pytest.fixture(autouse=True)
def data_folder(monkeypatch, tmp_path_factory):
    folder = tmp_path_factory.mktemp("data")
    monkeypatch.setattr(settings, "DATA_FOLDER", str(folder))
    monkeypatch.setattr(settings, "PLUGINS_FOLDER", str(folder / "plugins"))
    monkeypatch.setattr(settings, "HISTORY_FILE", str(folder / "chats.db"))
    monkeypatch.setattr(settings, "MEMORY_FILE", str(folder / "memory.db"))
    monkeypatch.setattr(settings, "KNOWLEDGE_FILE", str(folder / "knowledge.db"))
    monkeypatch.setattr(settings, "MCP_SERVERS_FILE", str(folder / "mcp-servers.json"))
    monkeypatch.setattr(settings, "API_KEYS_FILE", str(folder / "api-keys.json"))
    monkeypatch.setattr(settings, "MY_AGENTS_FOLDER", str(folder / "agents"))
    monkeypatch.setattr(settings, "MY_WORKFLOWS_FOLDER", str(folder / "workflows"))
    monkeypatch.setattr(settings, "USERS_FILE", str(folder / "users.db"))
    monkeypatch.setattr(settings, "LOGIN_ON", False)
    monkeypatch.setattr(settings, "ALLOWED_HOSTS", "testserver", raising=False)
    react_folder = folder / "frontend"
    react_folder.mkdir()
    (react_folder / "index.html").write_text(FAKE_REACT_PAGE, encoding="utf-8")
    monkeypatch.setattr(settings, "FRONTEND_FOLDER", str(react_folder))
    return folder


@pytest.fixture
def fake_goose(monkeypatch, tmp_path, data_folder):
    monkeypatch.setattr(settings, "GOOSE_COMMAND", FAKE_GOOSE)
    monkeypatch.setattr(settings, "API_MODELS", "openai/model-a,openai/model-b")
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    monkeypatch.setattr(settings, "SKILLS_FOLDER", str(tmp_path))
    monkeypatch.setattr(settings, "AGENTS_FOLDER", str(tmp_path / "agents"))
    monkeypatch.setattr(settings, "WORKFLOWS_FOLDER", str(tmp_path / "workflows"))
    monkeypatch.setattr(settings, "WORK_FOLDER", str(tmp_path))
    yield tmp_path
    leftovers = wait_for_fake_goose_to_end()
    kill_processes(leftovers)
    assert leftovers == [], "a goose process was still running after the test"
