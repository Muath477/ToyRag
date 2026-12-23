import os
import sqlite3
import time
from contextlib import closing

TEXT_LIMIT = 500


def open_memory(memory_file):
    folder = os.path.dirname(memory_file)
    if folder:
        os.makedirs(folder, exist_ok=True)
    connection = sqlite3.connect(memory_file)
    connection.row_factory = sqlite3.Row
    connection.execute(
        "CREATE TABLE IF NOT EXISTS memories (id INTEGER PRIMARY KEY, account TEXT,"
        " text TEXT, created_at REAL)"
    )
    add_source_column(connection)
    return connection


def add_source_column(connection):
    columns = [row["name"] for row in connection.execute("PRAGMA table_info(memories)")]
    if "source" not in columns:
        connection.execute("ALTER TABLE memories ADD COLUMN source TEXT DEFAULT 'said'")


def add_memory(memory_file, account, text, source="said"):
    text = " ".join(str(text).split())[:TEXT_LIMIT]
    if not text:
        raise ValueError("اكتب الشي اللي تبغاني أتذكره")
    with closing(open_memory(memory_file)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO memories (account, text, created_at, source) VALUES (?, ?, ?, ?)",
            (account, text, time.time(), source),
        )
    return {"id": cursor.lastrowid, "text": text, "source": source}


def same_meaning(one, other):
    return " ".join(one.split()).casefold() == " ".join(other.split()).casefold()


def remember_learned(memory_file, account, text):
    text = " ".join(str(text).split())[:TEXT_LIMIT]
    if not text:
        return None
    saved = list_memories(memory_file, account)
    if any(same_meaning(memory["text"], text) for memory in saved):
        return None
    return add_memory(memory_file, account, text, "learned")


def list_memories(memory_file, account):
    with closing(open_memory(memory_file)) as connection:
        rows = connection.execute(
            "SELECT id, text, source FROM memories WHERE account = ? ORDER BY source = 'learned', id DESC",
            (account,),
        ).fetchall()
    return [{"id": row["id"], "text": row["text"], "source": row["source"] or "said"} for row in rows]


def delete_memory(memory_file, account, memory_id):
    with closing(open_memory(memory_file)) as connection, connection:
        cursor = connection.execute("DELETE FROM memories WHERE id = ? AND account = ?", (memory_id, account))
    return cursor.rowcount > 0
