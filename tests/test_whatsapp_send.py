import asyncio
import json

import pytest
from fastapi.testclient import TestClient

from app import settings, whatsapp_chat_tools, whatsapp_contacts, whatsapp_send_routes
from app.main import app
from app.whatsapp_contacts import read_phone_number

SARA = "966500000000@s.whatsapp.net"


class FakeWhatsApp:
    def __init__(self, contacts):
        self.contacts = contacts

    async def call_tool(self, name, arguments):
        return json.dumps(self.contacts)


@pytest.fixture
def linked(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "WHATSAPP_FOLDER", str(tmp_path / "whatsapp"))
    monkeypatch.setattr(settings, "LOGIN_ON", False)
    sent = []

    async def fake_send(jid, text):
        sent.append((jid, text))

    async def fake_open():
        return FakeWhatsApp([{"jid": SARA, "name": "سارة"}])

    for module in (whatsapp_send_routes, whatsapp_chat_tools):
        monkeypatch.setattr(module, "read_login_state", lambda: {"connected": True})
        monkeypatch.setattr(module, "send_whatsapp_message", fake_send)
    monkeypatch.setattr(whatsapp_contacts, "open_whatsapp", fake_open)
    return sent


@pytest.mark.parametrize("text, number", [
    ("0500000000", "966500000000"), ("+966 50 000 0000", "966500000000"),
    ("٠٥٠٠٠٠٠٠٠٠", "966500000000"), ("سارة", ""), ("123", ""),
])
def test_phone_numbers(text, number):
    assert read_phone_number(text) == number


def test_contacts_need_a_linked_phone(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "WHATSAPP_FOLDER", str(tmp_path / "whatsapp"))
    monkeypatch.setattr(settings, "LOGIN_ON", False)
    answer = TestClient(app).post("/api/whatsapp/contacts", json={"name": "سارة"})
    assert answer.status_code == 409


def test_find_and_send_after_confirm(linked):
    client = TestClient(app)
    contacts = client.post("/api/whatsapp/contacts", json={"name": "سارة"}).json()["contacts"]
    assert contacts == [{"jid": SARA, "name": "سارة"}]
    assert linked == []
    assert client.post("/api/whatsapp/send", json={"jid": SARA, "text": " هلا "}).json() == {"sent": True}
    assert linked == [(SARA, "هلا")]


def test_send_refuses_bad_chat_ids(linked):
    client = TestClient(app)
    assert client.post("/api/whatsapp/send", json={"jid": "evil", "text": "هلا"}).status_code == 400
    assert client.post("/api/whatsapp/send", json={"jid": SARA, "text": "  "}).status_code == 400
    assert linked == []


def test_tool_sends_to_one_contact_only(linked, monkeypatch):
    answer = asyncio.run(whatsapp_chat_tools.send_whatsapp_text({"to": "سارة", "text": "بجي بعد شوي"}))
    assert "انرسلت" in answer and linked == [(SARA, "بجي بعد شوي")]

    async def two_people(name):
        return [{"jid": SARA, "name": "سارة"}, {"jid": "1@s.whatsapp.net", "name": "سارة أحمد"}]

    monkeypatch.setattr(whatsapp_chat_tools, "find_contacts", two_people)
    answer = asyncio.run(whatsapp_chat_tools.send_whatsapp_text({"to": "سارة", "text": "ثانية"}))
    assert "أكثر من شخص" in answer and len(linked) == 1


def test_status_is_not_supported():
    answer = asyncio.run(whatsapp_chat_tools.post_whatsapp_status({"text": "هلا"}))
    assert "ما يدعمه" in answer
