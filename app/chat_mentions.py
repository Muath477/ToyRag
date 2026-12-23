import re

from app.chat_history import chat_exists, chat_title

MENTION_PATTERN = re.compile(r"&(\d{1,18})\b")
MENTION_LIMIT = 3
CHAT_CHARACTER_LIMIT = 6000


def read_chat_mentions(text):
    chat_ids = []
    for found in MENTION_PATTERN.finditer(text):
        chat_id = int(found.group(1))
        if chat_id not in chat_ids:
            chat_ids.append(chat_id)
    clean_text = MENTION_PATTERN.sub("", text).strip()
    return chat_ids[:MENTION_LIMIT], clean_text


def name_mentions(history_file, text, account):
    def put_title(found):
        chat_id = int(found.group(1))
        if not chat_exists(history_file, chat_id, account):
            return found.group(0)
        title = chat_title(history_file, chat_id)
        return f"«{title}»" if title else found.group(0)

    return MENTION_PATTERN.sub(put_title, text)
