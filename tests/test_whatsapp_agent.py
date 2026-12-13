import asyncio
import json
import sys
from datetime import datetime

import pytest

from app import settings, whatsapp_link, whatsapp_reply
from app.mcp_client import start_mcp_client
from app.whatsapp_hours import arrived_in_reply_time, is_reply_time
from app.whatsapp_store import load_report, load_whatsapp_settings, save_whatsapp_settings

FAKE_SERVER = "tests/fake_whatsapp.py"


@pytest.fixture
def whatsapp_folder(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "WHATSAPP_FOLDER", str(tmp_path))
    sent_file = tmp_path / "sent.jsonl"

    async def start_fake(command, args, folder, environment):
        return await start_mcp_client(sys.executable, [FAKE_SERVER, str(sent_file)], None, None)

    async def fake_model(model, prompt_text):
        return "أبشر، شوي وأرد عليك"

    monkeypatch.setattr(whatsapp_link, "start_mcp_client", start_fake)
    server_file = tmp_path / "server" / "src" / "main.ts"
    server_file.parent.mkdir(parents=True)
    server_file.write_text("")
    monkeypatch.setattr(settings, "WHATSAPP_SERVER_FOLDER", str(tmp_path / "server"))
    monkeypatch.setattr(whatsapp_reply, "ask_model_for_text", fake_model)
    return sent_file


def run_reply_pass(changes):
    whatsapp_settings = save_whatsapp_settings(changes)

    async def reply_and_close():
        try:
            return await whatsapp_reply.reply_to_new_messages(whatsapp_settings, {"provider": "ollama"})
        finally:
            await whatsapp_link.close_whatsapp()

    return asyncio.run(reply_and_close())


def test_night_hours_wrap_past_midnight():
    night = {"start_hour": 22, "end_hour": 7}
    assert is_reply_time(night, datetime(2026, 1, 1, 23))
    assert is_reply_time(night, datetime(2026, 1, 1, 3))
    assert not is_reply_time(night, datetime(2026, 1, 1, 12))


def test_message_time_uses_the_user_offset():
    evening = {"start_hour": 23, "end_hour": 1, "utc_offset_minutes": 180}
    assert arrived_in_reply_time(evening, "2026-12-13T20:30:00.000Z")
    assert not arrived_in_reply_time({**evening, "utc_offset_minutes": 0}, "2026-12-13T20:30:00.000Z")


def test_replies_only_to_new_private_messages(whatsapp_folder):
    entries = run_reply_pass({"start_hour": 22, "end_hour": 7, "enabled_at": "2026-12-13T19:00:00.000Z"})
    sent = [json.loads(line) for line in whatsapp_folder.read_text().splitlines()]
    assert [entry["chat_name"] for entry in entries] == ["Sara"]
    assert sent == [{"recipient": "111@s.whatsapp.net", "message": "(رد آلي)\nأبشر، شوي وأرد عليك"}]
    assert load_report()[0]["sent"] is True


def test_does_not_answer_the_same_message_twice(whatsapp_folder):
    changes = {"start_hour": 22, "end_hour": 7, "enabled_at": "2026-12-13T19:00:00.000Z"}
    run_reply_pass(changes)
    assert run_reply_pass(changes) == []


def test_skips_messages_outside_the_hours(whatsapp_folder):
    entries = run_reply_pass({"start_hour": 8, "end_hour": 17, "enabled_at": "2026-12-13T19:00:00.000Z"})
    assert entries == []
    assert not whatsapp_folder.exists()


def test_automatic_note_can_be_turned_off(whatsapp_folder):
    run_reply_pass({"say_it_is_automatic": False, "start_hour": 0, "end_hour": 0, "enabled_at": "2026-12-13T19:00:00.000Z"})
    assert json.loads(whatsapp_folder.read_text())["message"] == "أبشر، شوي وأرد عليك"


def test_settings_start_switched_off_and_say_it_is_automatic(whatsapp_folder):
    saved = load_whatsapp_settings()
    assert saved["enabled"] is False
    assert saved["say_it_is_automatic"] is True


def test_login_code_comes_from_the_newest_log_line(whatsapp_folder, tmp_path):
    lines = [{"qrCodeData": "first"}, {"msg": "Connection opened. WA user: Muath"}]
    (tmp_path / "wa-logs.txt").write_text("\n".join(json.dumps(line) for line in lines))
    assert whatsapp_link.read_login_state()["connected"] is True
    lines.append({"qrCodeData": "second"})
    (tmp_path / "wa-logs.txt").write_text("\n".join(json.dumps(line) for line in lines))
    assert whatsapp_link.read_login_state()["code"] == "second"
