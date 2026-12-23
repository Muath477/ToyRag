import asyncio

import pytest
from fastapi.testclient import TestClient

from app import settings, whatsapp_chat_tools, whatsapp_send_routes
from app.main import app
from app.whatsapp_contacts import read_phone_number
from tests.fake_people import person, use_people

SARA = "966500000000@s.whatsapp.net"


def send_with_tool(receiver, text="هلا"):
    return asyncio.run(whatsapp_chat_tools.send_whatsapp_text({"to": receiver, "text": text}))


@pytest.fixture
def linked(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "WHATSAPP_FOLDER", str(tmp_path / "whatsapp"))
    monkeypatch.setattr(settings, "LOGIN_ON", False)
    sent = []

    async def fake_send(jid, text):
        sent.append((jid, text))

    use_people(monkeypatch, [person("966500000000", "سارة")])
    for module in (whatsapp_send_routes, whatsapp_chat_tools):
        monkeypatch.setattr(module, "read_login_state", lambda: {"connected": True})
        monkeypatch.setattr(module, "send_whatsapp_message", fake_send)
    return sent


@pytest.mark.parametrize("text, number", [
    ("0500000000", "966500000000"), ("+966 50 000 0000", "966500000000"),
    ("٠٥٠٠٠٠٠٠٠٠", "966500000000"), ("سارة", ""), ("123", ""),
    ("501234567", "966501234567"), ("00966500000000", "966500000000"), ("0112345678", ""),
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
    assert contacts == [{"jid": SARA, "name": "سارة", "number": "966500000000"}]
    assert linked == []
    assert client.post("/api/whatsapp/send", json={"jid": SARA, "text": " هلا "}).json() == {"sent": True}
    assert linked == [(SARA, "هلا")]


def test_send_refuses_bad_chat_ids(linked):
    client = TestClient(app)
    assert client.post("/api/whatsapp/send", json={"jid": "evil", "text": "هلا"}).status_code == 400
    assert client.post("/api/whatsapp/send", json={"jid": SARA, "text": "  "}).status_code == 400
    assert linked == []


def test_tool_shows_the_exact_contact_before_sending(linked):
    answer = send_with_tool("سارة")
    assert "ما أرسلت شي" in answer and "سارة (966500000000)" in answer
    assert linked == []
    assert "انرسلت لـ سارة (966500000000)" in send_with_tool("سارة (966500000000)")
    assert "انرسلت" in send_with_tool("0511111111")
    assert linked == [(SARA, "هلا"), ("966511111111@s.whatsapp.net", "هلا")]


def test_tool_never_sends_to_a_wrong_pair(linked, monkeypatch):
    use_people(monkeypatch, [person("1", "سارة"), person("2", "سارة أحمد")])
    assert "ما أرسلت شي" in send_with_tool("سارة (3)")
    assert "ما أرسلت شي" in send_with_tool("سار")
    assert linked == []


def test_tool_sends_to_a_group_by_its_label(linked, monkeypatch):
    use_people(monkeypatch, [], [{"jid": "7@g.us", "name": "العائلة"}])
    assert "العائلة (قروب)" in send_with_tool("العائلة")
    send_with_tool("العائلة (قروب)")
    assert linked == [("7@g.us", "هلا")]


def test_status_is_not_supported():
    answer = asyncio.run(whatsapp_chat_tools.post_whatsapp_status({"text": "هلا"}))
    assert "ما يدعمه" in answer
