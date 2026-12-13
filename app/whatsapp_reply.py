from datetime import datetime, timedelta, timezone

from app.mcp_client import McpClientError
from app.model_text import ask_model_for_text
from app.whatsapp_hours import arrived_in_reply_time
from app.whatsapp_link import list_chat_messages, list_whatsapp_chats, send_whatsapp_message
from app.whatsapp_store import add_report_entry, load_answered_times, load_report, save_answered_time

CHATS_TO_CHECK = 20
MESSAGES_TO_READ = 12
REPLIES_PER_HOUR = 3


def utc_text(moment):
    return moment.strftime("%Y-%m-%dT%H:%M:%S.000Z")


def replies_in_last_hour(chat_id):
    hour_ago = utc_text(datetime.now(timezone.utc) - timedelta(hours=1))
    return sum(1 for entry in load_report() if entry.get("chat_id") == chat_id and entry.get("time", "") > hour_ago)


def needs_reply(chat, whatsapp_settings, answered):
    message_time = chat.get("last_message_time") or ""
    if chat.get("is_group") or chat.get("last_is_from_me") or not message_time:
        return False
    if message_time <= whatsapp_settings.get("enabled_at", "") or message_time <= answered.get(chat["jid"], ""):
        return False
    if not arrived_in_reply_time(whatsapp_settings, message_time):
        return False
    return replies_in_last_hour(chat["jid"]) < REPLIES_PER_HOUR


def write_chat_lines(messages):
    lines = []
    for message in messages:
        speaker = "أنا" if message.get("is_from_me") else "هو"
        lines.append(f"{speaker}: {str(message.get('content') or '').strip()}")
    return "\n".join(lines)


def build_reply_prompt(whatsapp_settings, messages):
    examples = "\n".join(f"- {text}" for text in whatsapp_settings["style_examples"])
    return (
        "أنت ترد على الواتساب بدال صاحب الرقم وبأسلوبه.\n"
        f"وصف أسلوبه:\n{whatsapp_settings['style_notes'] or 'رسائل قصيرة وودية'}\n"
        f"أمثلة من رسائله:\n{examples or '- تمام'}\n"
        f"تعليماته لك:\n{whatsapp_settings['instructions'] or 'قل إنه بيرد بنفسه بعدين'}\n\n"
        f"المحادثة:\n{write_chat_lines(messages)}\n\n"
        "اكتب رد واحد قصير على آخر رسالة بأسلوبه. لا توعد بموعد ولا فلوس ولا شي ما تعرفه، "
        "وإذا ما تعرف الجواب قل إنه بيرد بنفسه. اكتب نص الرد بس."
    )


def add_automatic_note(whatsapp_settings, reply_text):
    if whatsapp_settings["say_it_is_automatic"] and whatsapp_settings["automatic_note"].strip():
        return f"{whatsapp_settings['automatic_note'].strip()}\n{reply_text}"
    return reply_text


async def reply_to_chat(chat, whatsapp_settings, model):
    messages = await list_chat_messages(chat["jid"], MESSAGES_TO_READ)
    reply_text = await ask_model_for_text(model, build_reply_prompt(whatsapp_settings, messages))
    entry = {"time": utc_text(datetime.now(timezone.utc)), "chat_id": chat["jid"], "chat_name": chat.get("name", "")}
    entry["their_message"] = chat.get("last_message_preview") or ""
    entry["reply"] = add_automatic_note(whatsapp_settings, reply_text)
    entry["sent"] = False
    if reply_text:
        try:
            await send_whatsapp_message(chat["jid"], entry["reply"])
            entry["sent"] = True
        except McpClientError as problem:
            entry["problem"] = str(problem)
    save_answered_time(chat["jid"], chat["last_message_time"])
    add_report_entry(entry)
    return entry


async def reply_to_new_messages(whatsapp_settings, model):
    answered = load_answered_times()
    entries = []
    for chat in await list_whatsapp_chats(CHATS_TO_CHECK):
        if needs_reply(chat, whatsapp_settings, answered):
            entries.append(await reply_to_chat(chat, whatsapp_settings, model))
    return entries
