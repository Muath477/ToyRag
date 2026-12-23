import re

from app.arabic_text import normalize_text
from app.whatsapp_link import open_whatsapp
from app.whatsapp_messages import list_chat_messages, list_whatsapp_chats, read_json_list

ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
NUMBER_SIGNS = re.compile(r"[\s+\-()]")
PERSON_ENDING = "@s.whatsapp.net"
CHAT_ENDINGS = (PERSON_ENDING, "@g.us")
MOST_CONTACTS = 5


def read_phone_number(text):
    plain = NUMBER_SIGNS.sub("", text.translate(ARABIC_DIGITS))
    if not plain.isdigit() or not 9 <= len(plain) <= 15:
        return ""
    if plain.startswith("00"):
        plain = plain[2:]
    if plain.startswith("05") and len(plain) == 10:
        plain = plain[1:]
    if plain.startswith("5") and len(plain) == 9:
        plain = "966" + plain
    return "" if plain.startswith("0") else plain


def make_contact(jid, name):
    account = jid.split("@")[0]
    number = account if jid.endswith(PERSON_ENDING) else ""
    shown_name = account if not name or name == jid else name
    return {"jid": jid, "name": shown_name, "number": number}


def write_contact_label(contact):
    if not contact["number"]:
        return f"{contact['name']} (قروب)"
    if contact["name"] == contact["number"]:
        return contact["number"]
    return f"{contact['name']} ({contact['number']})"


def same_name(one, other):
    return " ".join(normalize_text(one).split()) == " ".join(normalize_text(other).split())


async def search_saved_contacts(name):
    client = await open_whatsapp()
    found = read_json_list(await client.call_tool("search_contacts", {"query": name}))
    return [make_contact(item["jid"], item.get("name")) for item in found if is_chat_id(item.get("jid", ""))]


async def search_recent_chats(name):
    chats = [chat for chat in await list_whatsapp_chats(100) if is_chat_id(chat.get("jid", ""))]
    wanted = normalize_text(name)
    return [make_contact(chat["jid"], chat.get("name")) for chat in chats if wanted in normalize_text(chat.get("name") or "")]


async def search_both_lists(name):
    contacts = []
    for contact in await search_saved_contacts(name) + await search_recent_chats(name):
        if contact["jid"] not in [other["jid"] for other in contacts]:
            contacts.append(contact)
    return contacts


async def find_contacts(name):
    name = name.strip()[:80]
    if not name:
        return []
    number = read_phone_number(name)
    if number:
        return [make_contact(number + PERSON_ENDING, "")]
    contacts = await search_both_lists(name)
    exact = [contact for contact in contacts if same_name(contact["name"], name)]
    return (exact or contacts)[:MOST_CONTACTS]


def is_chat_id(jid):
    return isinstance(jid, str) and jid.endswith(CHAT_ENDINGS) and len(jid) < 80


async def read_last_messages(jid, limit):
    messages = await list_chat_messages(jid, limit)
    return [
        {"fromMe": bool(item.get("is_from_me")), "text": str(item.get("content") or ""), "time": item.get("timestamp", "")}
        for item in messages
        if item.get("content")
    ]
