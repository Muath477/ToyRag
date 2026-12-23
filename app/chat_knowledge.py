import sqlite3

from app import settings
from app.attached_files import name_attached, read_attached_sources
from app.chat_history import chat_exists, chat_title, save_message
from app.index_worker import ask_for_backfill
from app.knowledge_indexing import index_exchange
from app.knowledge_search import find_sources


async def look_up_sources(account, request):
    try:
        attached = await read_attached_sources(account, request.get("files"))
        return await find_sources(account, request["text"], request["chat_id"], attached)
    except sqlite3.Error:
        return []


def save_question(chat_id, account, user_text, file_ids=()):
    if not chat_exists(settings.HISTORY_FILE, chat_id, account):
        return None
    return save_message(settings.HISTORY_FILE, chat_id, "user", user_text, files=name_attached(account, file_ids))


def save_reply(chat_id, account, question_id, user_text, reply_text, file_report=None):
    if question_id is None:
        return
    save_message(settings.HISTORY_FILE, chat_id, "assistant", reply_text, file_report)
    chat = {"id": chat_id, "title": chat_title(settings.HISTORY_FILE, chat_id)}
    try:
        index_exchange(account, chat, question_id, user_text, reply_text)
    except sqlite3.Error:
        ask_for_backfill()
