import json

from app import whatsapp_contacts, whatsapp_messages


class FakeWhatsApp:
    def __init__(self, contacts, chats):
        self.contacts = contacts
        self.chats = chats

    async def call_tool(self, name, arguments):
        if name == "list_chats":
            return json.dumps(self.chats)
        return json.dumps([contact for contact in self.contacts if arguments["query"] in contact["name"]])


def use_people(monkeypatch, contacts, chats=()):
    async def fake_open():
        return FakeWhatsApp(contacts, list(chats))

    for module in (whatsapp_contacts, whatsapp_messages):
        monkeypatch.setattr(module, "open_whatsapp", fake_open)


def person(number, name):
    return {"jid": f"{number}@s.whatsapp.net", "name": name}
