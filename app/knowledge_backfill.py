from contextlib import closing

from app import settings
from app.account_memory import open_memory
from app.chat_history import open_history
from app.knowledge_indexing import index_exchange, index_memory
from app.knowledge_sources import saved_refs


def read_exchanges(history_file):
    with closing(open_history(history_file)) as connection:
        rows = connection.execute(
            "SELECT messages.id, messages.chat_id, messages.role, messages.text, chats.title,"
            " chats.account FROM messages JOIN chats ON chats.id = messages.chat_id"
            " ORDER BY messages.chat_id, messages.id"
        ).fetchall()
    exchanges = []
    for question, reply in zip(rows, rows[1:]):
        same_chat = question["chat_id"] == reply["chat_id"]
        if same_chat and question["role"] == "user" and reply["role"] == "assistant":
            exchanges.append((question, reply))
    return exchanges


def backfill_chats():
    done = {}
    for question, reply in read_exchanges(settings.HISTORY_FILE):
        account = question["account"]
        if settings.LOGIN_ON and not account:
            continue
        if account not in done:
            done[account] = saved_refs(settings.KNOWLEDGE_FILE, account, "chat")
        if f"{question['chat_id']}:{question['id']}" not in done[account]:
            chat = {"id": question["chat_id"], "title": question["title"]}
            index_exchange(account, chat, question["id"], question["text"], reply["text"])


def backfill_memories():
    with closing(open_memory(settings.MEMORY_FILE)) as connection:
        rows = connection.execute("SELECT id, account, text FROM memories").fetchall()
    done = {}
    for row in rows:
        if row["account"] not in done:
            done[row["account"]] = saved_refs(settings.KNOWLEDGE_FILE, row["account"], "memory")
        if str(row["id"]) not in done[row["account"]]:
            index_memory(row["account"], {"id": row["id"], "text": row["text"]})


def backfill_knowledge():
    backfill_chats()
    backfill_memories()
