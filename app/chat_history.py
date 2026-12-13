import os
import sqlite3
import time
from contextlib import closing

TITLE_LENGTH = 40


def open_history(history_file):
    folder = os.path.dirname(history_file)
    if folder:
        os.makedirs(folder, exist_ok=True)
    connection = sqlite3.connect(history_file)
    connection.row_factory = sqlite3.Row
    connection.execute(
        "CREATE TABLE IF NOT EXISTS chats (id INTEGER PRIMARY KEY, title TEXT, created_at REAL)"
    )
    connection.execute(
        "CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, chat_id INTEGER,"
        " role TEXT, text TEXT, created_at REAL)"
    )
    return connection


def create_chat(history_file, first_text):
    title = first_text.strip().replace("\n", " ")[:TITLE_LENGTH] or "محادثة"
    with closing(open_history(history_file)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO chats (title, created_at) VALUES (?, ?)", (title, time.time())
        )
        return {"id": cursor.lastrowid, "title": title}


def list_chats(history_file):
    with closing(open_history(history_file)) as connection:
        rows = connection.execute("SELECT id, title FROM chats ORDER BY id DESC").fetchall()
    return [{"id": row["id"], "title": row["title"]} for row in rows]


def chat_exists(history_file, chat_id):
    with closing(open_history(history_file)) as connection:
        row = connection.execute("SELECT id FROM chats WHERE id = ?", (chat_id,)).fetchone()
    return row is not None


def save_message(history_file, chat_id, role, text):
    with closing(open_history(history_file)) as connection, connection:
        connection.execute(
            "INSERT INTO messages (chat_id, role, text, created_at) SELECT ?, ?, ?, ?"
            " WHERE EXISTS (SELECT id FROM chats WHERE id = ?)",
            (chat_id, role, text, time.time(), chat_id),
        )


def load_messages(history_file, chat_id):
    with closing(open_history(history_file)) as connection:
        rows = connection.execute(
            "SELECT role, text FROM messages WHERE chat_id = ? ORDER BY id", (chat_id,)
        ).fetchall()
    return [{"role": row["role"], "text": row["text"]} for row in rows]


def delete_chat(history_file, chat_id):
    with closing(open_history(history_file)) as connection, connection:
        connection.execute("DELETE FROM messages WHERE chat_id = ?", (chat_id,))
        connection.execute("DELETE FROM chats WHERE id = ?", (chat_id,))
