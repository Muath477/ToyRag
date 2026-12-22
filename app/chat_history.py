import json
import os
import sqlite3
import time
from contextlib import closing

TITLE_LENGTH = 40


def add_account_column(connection):
    columns = [row["name"] for row in connection.execute("PRAGMA table_info(chats)")]
    if "account" not in columns:
        connection.execute("ALTER TABLE chats ADD COLUMN account TEXT NOT NULL DEFAULT ''")


def add_file_report_column(connection):
    columns = [row["name"] for row in connection.execute("PRAGMA table_info(messages)")]
    if "file_report" not in columns:
        connection.execute("ALTER TABLE messages ADD COLUMN file_report TEXT")


def open_history(history_file):
    folder = os.path.dirname(history_file)
    if folder:
        os.makedirs(folder, exist_ok=True)
    connection = sqlite3.connect(history_file)
    connection.row_factory = sqlite3.Row
    connection.execute(
        "CREATE TABLE IF NOT EXISTS chats (id INTEGER PRIMARY KEY, title TEXT, created_at REAL)"
    )
    add_account_column(connection)
    connection.execute(
        "CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, chat_id INTEGER,"
        " role TEXT, text TEXT, created_at REAL)"
    )
    add_file_report_column(connection)
    return connection


def give_old_chats(history_file, account):
    with closing(open_history(history_file)) as connection, connection:
        connection.execute("UPDATE chats SET account = ? WHERE account = ''", (account,))


def create_chat(history_file, account, first_text):
    title = first_text.strip().replace("\n", " ")[:TITLE_LENGTH] or "محادثة"
    with closing(open_history(history_file)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO chats (title, account, created_at) VALUES (?, ?, ?)",
            (title, account, time.time()),
        )
        return {"id": cursor.lastrowid, "title": title}


def list_chats(history_file, account):
    with closing(open_history(history_file)) as connection:
        rows = connection.execute(
            "SELECT id, title FROM chats WHERE account = ? ORDER BY id DESC", (account,)
        ).fetchall()
    return [{"id": row["id"], "title": row["title"]} for row in rows]


def chat_exists(history_file, chat_id, account):
    with closing(open_history(history_file)) as connection:
        row = connection.execute(
            "SELECT id FROM chats WHERE id = ? AND account = ?", (chat_id, account)
        ).fetchone()
    return row is not None


def chat_title(history_file, chat_id):
    with closing(open_history(history_file)) as connection:
        row = connection.execute("SELECT title FROM chats WHERE id = ?", (chat_id,)).fetchone()
    return row["title"] if row else ""


def save_message(history_file, chat_id, role, text, file_report=None):
    report_text = json.dumps(file_report, ensure_ascii=False) if file_report else None
    with closing(open_history(history_file)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO messages (chat_id, role, text, created_at, file_report) SELECT ?, ?, ?, ?, ?"
            " WHERE EXISTS (SELECT id FROM chats WHERE id = ?)",
            (chat_id, role, text, time.time(), report_text, chat_id),
        )
    return cursor.lastrowid


def read_message_row(row):
    message = {"role": row["role"], "text": row["text"]}
    if row["file_report"]:
        message["fileReport"] = json.loads(row["file_report"])
    return message


def load_messages(history_file, chat_id, account):
    with closing(open_history(history_file)) as connection:
        rows = connection.execute(
            "SELECT messages.role, messages.text, messages.file_report FROM messages"
            " JOIN chats ON chats.id = messages.chat_id"
            " WHERE messages.chat_id = ? AND chats.account = ? ORDER BY messages.id",
            (chat_id, account),
        ).fetchall()
    return [read_message_row(row) for row in rows]


def delete_chat(history_file, chat_id, account):
    with closing(open_history(history_file)) as connection, connection:
        cursor = connection.execute(
            "DELETE FROM chats WHERE id = ? AND account = ?", (chat_id, account)
        )
        if cursor.rowcount:
            connection.execute("DELETE FROM messages WHERE chat_id = ?", (chat_id,))
    return cursor.rowcount > 0


def messages_before_now(history_file, chat_id, account):
    return load_messages(history_file, chat_id, account)[:-1]
