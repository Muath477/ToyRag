import re

from app.whatsapp_link import list_chat_messages, list_whatsapp_chats, open_whatsapp, read_json_list

ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
NUMBER_SIGNS = re.compile(r"[\s+\-()]")
CHAT_ENDINGS = ("@s.whatsapp.net", "@g.us")
MOST_CONTACTS = 5


def read_phone_number(text):
    plain = NUMBER_SIGNS.sub("", text.translate(ARABIC_DIGITS))
    if not plain.isdigit() or not 9 <= len(plain) <= 15:
        return ""
    if plain.startswith("00"):
        plain = plain[2:]
    if plain.startswith("05") and len(plain) == 10:
        plain = "966" + plain[1:]
    return plain


def make_contact(jid, name):
    return {"jid": jid, "name": name or jid.split("@")[0]}


async def search_saved_contacts(name):
    client = await open_whatsapp()
    found = read_json_list(await client.call_tool("search_contacts", {"query": name}))
    return [make_contact(item["jid"], item.get("name")) for item in found if is_chat_id(item.get("jid", ""))]


async def search_recent_chats(name):
    chats = await list_whatsapp_chats(100)
    matches = [chat for chat in chats if name in (chat.get("name") or "")]
    return [make_contact(chat["jid"], chat.get("name")) for chat in matches if is_chat_id(chat.get("jid", ""))]


async def find_contacts(name):
    name = name.strip()[:80]
    if not name:
        return []
    number = read_phone_number(name)
    if number:
        return [make_contact(number + "@s.whatsapp.net", name)]
    contacts = await search_saved_contacts(name) or await search_recent_chats(name)
    return contacts[:MOST_CONTACTS]


def is_chat_id(jid):
    return isinstance(jid, str) and jid.endswith(CHAT_ENDINGS) and len(jid) < 80


async def read_last_messages(jid, limit):
    messages = await list_chat_messages(jid, limit)
    return [
        {"fromMe": bool(item.get("is_from_me")), "text": str(item.get("content") or ""), "time": item.get("timestamp", "")}
        for item in messages
        if item.get("content")
    ]
