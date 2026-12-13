from app.whatsapp_contacts import find_contacts, read_last_messages
from app.whatsapp_link import read_login_state, send_whatsapp_message

NOT_LINKED = "الواتساب مو مربوط. اكتب: اربط الواتساب"


async def pick_one_contact(name):
    contacts = await find_contacts(str(name or ""))
    if not contacts:
        return None, f"ما لقيت أحد اسمه {name} في الواتساب."
    if len(contacts) > 1:
        names = "، ".join(contact["name"] for contact in contacts)
        return None, f"لقيت أكثر من شخص: {names}. اكتب الاسم كامل أو الرقم."
    return contacts[0], ""


async def send_whatsapp_text(arguments):
    if not read_login_state()["connected"]:
        return NOT_LINKED
    text = str(arguments.get("text") or "").strip()[:4000]
    if not text:
        return "الرسالة فاضية."
    contact, problem = await pick_one_contact(arguments.get("to"))
    if contact is None:
        return problem
    await send_whatsapp_message(contact["jid"], text)
    return f"انرسلت لـ {contact['name']}: {text}"


def write_message_line(message):
    who = "أنت" if message["fromMe"] else "هو"
    return f"{who}: {message['text']}"


async def read_whatsapp_chat(arguments):
    if not read_login_state()["connected"]:
        return NOT_LINKED
    contact, problem = await pick_one_contact(arguments.get("to"))
    if contact is None:
        return problem
    limit = max(1, min(int(arguments.get("limit") or 10), 30))
    messages = await read_last_messages(contact["jid"], limit)
    if not messages:
        return f"ما فيه رسائل مع {contact['name']}."
    return f"آخر رسائل {contact['name']}:\n" + "\n".join(write_message_line(item) for item in messages)


async def post_whatsapp_status(arguments):
    return "نشر الحالة ما يدعمه سيرفر الواتساب حالياً. أقدر أرسل رسالة لشخص أو قروب بدالها."
