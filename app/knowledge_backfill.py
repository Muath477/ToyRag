from contextlib import closing

from app import settings
from app.account_memory import open_memory
from app.chat_history import open_history
from app.knowledge_indexing import write_exchange_source, write_memory_source
from app.knowledge_sources import save_sources, saved_refs

BACKFILL_BATCH = 50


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


def list_chat_sources():
    items = []
    for question, reply in read_exchanges(settings.HISTORY_FILE):
        if settings.LOGIN_ON and not question["account"]:
            continue
        chat = {"id": question["chat_id"], "title": question["title"]}
        source = write_exchange_source(chat, question["id"], question["text"], reply["text"])
        items.append({"row_id": question["id"], "account": question["account"], "source": source})
    return items


def list_memory_sources():
    with closing(open_memory(settings.MEMORY_FILE)) as connection:
        rows = connection.execute("SELECT id, account, text FROM memories").fetchall()
    return [{"row_id": row["id"], "account": row["account"], "source": write_memory_source(row)}
            for row in rows]


def keep_missing(items, kind):
    saved = {}
    missing = []
    for item in items:
        account = item["account"]
        if account not in saved:
            saved[account] = saved_refs(settings.KNOWLEDGE_FILE, account, kind)
        if item["source"]["ref"] not in saved[account]:
            missing.append(item)
    return missing


def drop_deleted(connection, table, items):
    kept = []
    for item in items:
        if connection.execute(f"SELECT id FROM {table} WHERE id = ?", (item["row_id"],)).fetchone():
            kept.append(item)
    return kept


def save_missing(open_table, table, items):
    for start in range(0, len(items), BACKFILL_BATCH):
        with closing(open_table()) as connection:
            still_there = drop_deleted(connection, table, items[start:start + BACKFILL_BATCH])
        save_sources(settings.KNOWLEDGE_FILE, still_there)


def backfill_knowledge():
    chats = keep_missing(list_chat_sources(), "chat")
    save_missing(lambda: open_history(settings.HISTORY_FILE), "messages", chats)
    memories = keep_missing(list_memory_sources(), "memory")
    save_missing(lambda: open_memory(settings.MEMORY_FILE), "memories", memories)
