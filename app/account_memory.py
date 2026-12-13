import os
import sqlite3
import time
from contextlib import closing

MEMORY_LIMIT = 40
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
    return connection


def add_memory(memory_file, account, text):
    text = " ".join(str(text).split())[:TEXT_LIMIT]
    if not text:
        raise ValueError("اكتب الشي اللي تبغاني أتذكره")
    with closing(open_memory(memory_file)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO memories (account, text, created_at) VALUES (?, ?, ?)",
            (account, text, time.time()),
        )
    return {"id": cursor.lastrowid, "text": text}


def list_memories(memory_file, account):
    with closing(open_memory(memory_file)) as connection:
        rows = connection.execute(
            "SELECT id, text FROM memories WHERE account = ? ORDER BY id DESC LIMIT ?",
            (account, MEMORY_LIMIT),
        ).fetchall()
    return [{"id": row["id"], "text": row["text"]} for row in rows]


def delete_memory(memory_file, account, memory_id):
    with closing(open_memory(memory_file)) as connection, connection:
        connection.execute("DELETE FROM memories WHERE id = ? AND account = ?", (memory_id, account))
