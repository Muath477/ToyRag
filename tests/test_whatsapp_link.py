import asyncio
import json
import os

import pytest
from fastapi.testclient import TestClient

from app import settings, whatsapp_link
from app.main import app
from app.whatsapp_store import load_whatsapp_settings, save_whatsapp_settings

OPENED = {"msg": "Connection opened. WA user: Muath"}
CLOSED = {"msg": "Connection closed. Reason: restartRequired"}
LOGGED_OUT = {"msg": "Connection closed. Reason: loggedOut"}


class FakeClient:
    def __init__(self):
        self.running = True

    def is_running(self):
        return self.running

    async def stop(self):
        self.running = False


@pytest.fixture
def phone(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "WHATSAPP_FOLDER", str(tmp_path / "whatsapp"))
    monkeypatch.setattr(settings, "WHATSAPP_SERVER_FOLDER", str(tmp_path))
    monkeypatch.setattr(whatsapp_link, "OPEN_WAIT_SECONDS", 1)
    monkeypatch.setitem(whatsapp_link.running_link, "client", None)
    (tmp_path / "src").mkdir()
    (tmp_path / "src" / "main.ts").write_text("")
    os.makedirs(tmp_path / "whatsapp" / "auth_info")
    (tmp_path / "whatsapp" / "auth_info" / "creds.json").write_text("{}")
    started = []

    async def fake_start(*parts):
        started.append(FakeClient())
        return started[-1]

    monkeypatch.setattr(whatsapp_link, "start_mcp_client", fake_start)
    return started


def write_log(*lines):
    with open(os.path.join(settings.WHATSAPP_FOLDER, "wa-logs.txt"), "a") as log:
        log.writelines(json.dumps(line) + "\n" for line in lines)


def key_files():
    return os.listdir(os.path.join(settings.WHATSAPP_FOLDER, "auth_info"))


def test_login_code_comes_from_the_newest_log_line(phone):
    write_log({"qrCodeData": "first"}, OPENED)
    assert whatsapp_link.read_login_state()["connected"] is True
    write_log({"qrCodeData": "second"})
    assert whatsapp_link.read_login_state()["code"] == "second"


def test_a_long_log_keeps_the_phone_linked(phone):
    write_log(OPENED, *[{"msg": "Storing message: " + "هلا" * 100}] * 600)
    assert whatsapp_link.read_login_state()["connected"] is True


def test_first_link_starts_a_fresh_server_once(phone):
    asyncio.run(whatsapp_link.open_whatsapp())
    write_log({"qrCodeData": "first"}, CLOSED, OPENED)
    asyncio.run(whatsapp_link.open_whatsapp())
    assert [client.running for client in phone] == [False, True]
    write_log(OPENED)
    asyncio.run(whatsapp_link.open_whatsapp())
    assert len(phone) == 2


def test_unlink_removes_the_keys_and_the_state(phone):
    write_log(OPENED)
    save_whatsapp_settings({"enabled": True})
    answer = TestClient(app).post("/api/whatsapp/disconnect")
    assert "الأجهزة المرتبطة" in answer.json()["text"]
    assert key_files() == []
    assert whatsapp_link.read_login_state() == {"connected": False, "code": "", "running": False}
    assert load_whatsapp_settings()["enabled"] is False


def test_unlinking_from_the_phone_lets_a_new_code_come(phone):
    write_log(OPENED, LOGGED_OUT)
    asyncio.run(whatsapp_link.open_whatsapp())
    assert key_files() == []
