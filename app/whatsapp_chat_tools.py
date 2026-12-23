import re

from app.whatsapp_contacts import find_contacts, read_last_messages, read_phone_number, write_contact_label
from app.whatsapp_link import read_login_state
from app.whatsapp_messages import send_whatsapp_message

NOT_LINKED = "الواتساب مو مربوط. اكتب: اربط الواتساب"
LABEL_END = re.compile(r"\s*\([^()]*\)\s*$")
SEND_AGAIN = "ما أرسلت شي للحين. لقيت: {labels}. إذا هذا المقصود أعد الطلب وخل to نفس النص بالضبط، وإذا مو واضح اسأل المستخدم."


def list_labels(contacts):
    return "، ".join(write_contact_label(contact) for contact in contacts)


def not_found(name):
    return f"ما لقيت أحد اسمه {name} في الواتساب."


async def pick_one_contact(name):
    contacts = await find_contacts(str(name or ""))
    if not contacts:
        return None, not_found(name)
    if len(contacts) > 1:
        return None, f"لقيت أكثر من شخص: {list_labels(contacts)}. اكتب الاسم كامل أو الرقم."
    return contacts[0], ""


async def pick_exact_contact(receiver):
    receiver = str(receiver or "").strip()
    if read_phone_number(receiver):
        return (await find_contacts(receiver))[0], ""
    contacts = await find_contacts(LABEL_END.sub("", receiver))
    if not contacts:
        return None, not_found(receiver)
    exact = [contact for contact in contacts if write_contact_label(contact) == receiver]
    if len(exact) != 1:
        return None, SEND_AGAIN.format(labels=list_labels(contacts))
    return exact[0], ""


async def send_whatsapp_text(arguments):
    if not read_login_state()["connected"]:
        return NOT_LINKED
    text = str(arguments.get("text") or "").strip()[:4000]
    if not text:
        return "الرسالة فاضية."
    contact, problem = await pick_exact_contact(arguments.get("to"))
    if contact is None:
        return problem
    await send_whatsapp_message(contact["jid"], text)
    return f"انرسلت لـ {write_contact_label(contact)}: {text}"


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
        return f"ما فيه رسائل مع {write_contact_label(contact)}."
    return f"آخر رسائل {write_contact_label(contact)}:\n" + "\n".join(write_message_line(item) for item in messages)


async def post_whatsapp_status(arguments):
    return "نشر الحالة ما يدعمه سيرفر الواتساب حالياً. أقدر أرسل رسالة لشخص أو قروب بدالها."
