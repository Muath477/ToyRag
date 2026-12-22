import os

import pytest
from fastapi.testclient import TestClient

from app import settings
from app.main import app
from app.work_files import find_work_file, read_work_files
from tests.chat_reader import read_reply
from tests.test_chat_owner import ALI, SARA, signed_in_client


def ask(client, text):
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": text, "modelId": "openai/model-a"})
        reply, _, events = read_reply(socket)
    return reply, events


def find_report(events):
    reports = [event["report"] for event in events if event["type"] == "files"]
    return reports[0] if reports else None


def test_a_written_file_is_reported_and_downloads(fake_goose):
    client = TestClient(app)
    _, events = ask(client, "write file hello.py")
    assert find_report(events)["names"] == ["hello.py"]
    chat_id = events[0]["chatId"]
    saved = client.get(f"/api/chats/{chat_id}/messages").json()
    assert saved[1]["fileReport"]["names"] == ["hello.py"]
    download = client.get("/api/work-files", params={"name": "hello.py"})
    assert download.text == "hello"
    assert "attachment" in download.headers["content-disposition"]


def test_a_claim_without_a_file_gives_a_warning(fake_goose):
    _, events = ask(TestClient(app), "تم إنشاء الملف hello.py")
    report = find_report(events)
    assert report["names"] == [] and "ما انحفظ شي" in report["warning"]


def test_a_plain_reply_has_no_report(fake_goose):
    _, events = ask(TestClient(app), "كيف الحال")
    assert find_report(events) is None


def test_a_windows_path_lands_in_the_work_folder(fake_goose):
    _, events = ask(TestClient(app), r"write file C:\Users\sara\Desktop\hello.py")
    assert find_report(events)["names"] == ["hello.py"]
    assert "hello.py" in [event for event in events if event["type"] == "notice"][0]["text"]
    assert os.path.isfile(os.path.join(settings.WORK_FOLDER, "hello.py"))


@pytest.mark.parametrize("name", ["../secret.txt", "/etc/passwd", "missing.txt", "data/users.db"])
def test_files_outside_the_work_folder_never_download(fake_goose, monkeypatch, name):
    (fake_goose.parent / "secret.txt").write_text("secret")
    (fake_goose / "data").mkdir()
    (fake_goose / "data" / "users.db").write_text("private")
    monkeypatch.setattr(settings, "DATA_FOLDER", str(fake_goose / "data"))
    assert TestClient(app).get("/api/work-files", params={"name": name}).status_code == 404


def test_hidden_files_and_bad_names_are_never_found(fake_goose):
    (fake_goose / ".env").write_text("key")
    assert find_work_file(".env") is None
    assert find_work_file("a\0b") is None


def test_another_account_cannot_download_my_file(fake_goose, monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    ali, sara = signed_in_client(ALI), signed_in_client(SARA)
    ask(ali, "write file plan.txt")
    assert ali.get("/api/work-files", params={"name": "plan.txt"}).status_code == 200
    assert sara.get("/api/work-files", params={"name": "plan.txt"}).status_code == 404


def test_the_data_folder_is_not_watched(fake_goose, monkeypatch):
    (fake_goose / "data").mkdir()
    (fake_goose / "data" / "chats.db").write_text("x")
    (fake_goose / "notes.txt").write_text("x")
    monkeypatch.setattr(settings, "DATA_FOLDER", str(fake_goose / "data"))
    assert list(read_work_files()) == ["notes.txt"]
