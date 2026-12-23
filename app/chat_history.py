import json
import time
from contextlib import closing

from app.chat_tables import open_history

TITLE_LENGTH = 40
BIGGEST_CHAT_ID = 2**63 - 1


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
            "SELECT id, title, COALESCE((SELECT MAX(created_at) FROM messages"
            " WHERE chat_id = chats.id), created_at, 0) AS updated_at"
            " FROM chats WHERE account = ? ORDER BY updated_at DESC, id DESC",
            (account,),
        ).fetchall()
    return [
        {"id": row["id"], "title": row["title"], "updatedAt": int(row["updated_at"])} for row in rows
    ]


def chat_exists(history_file, chat_id, account):
    if abs(chat_id) > BIGGEST_CHAT_ID:
        return False
    with closing(open_history(history_file)) as connection:
        row = connection.execute(
            "SELECT id FROM chats WHERE id = ? AND account = ?", (chat_id, account)
        ).fetchone()
    return row is not None


def chat_title(history_file, chat_id):
    with closing(open_history(history_file)) as connection:
        row = connection.execute("SELECT title FROM chats WHERE id = ?", (chat_id,)).fetchone()
    return row["title"] if row else ""


def write_json(value):
    return json.dumps(value, ensure_ascii=False) if value else None


def save_message(history_file, chat_id, role, text, file_report=None, files=None):
    with closing(open_history(history_file)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO messages (chat_id, role, text, created_at, file_report, files) SELECT ?, ?, ?, ?, ?, ?"
            " WHERE EXISTS (SELECT id FROM chats WHERE id = ?)",
            (chat_id, role, text, time.time(), write_json(file_report), write_json(files), chat_id),
        )
    return cursor.lastrowid


def read_message_row(row):
    message = {"role": row["role"], "text": row["text"]}
    if row["file_report"]:
        message["fileReport"] = json.loads(row["file_report"])
    if row["files"]:
        message["files"] = json.loads(row["files"])
    return message


def load_messages(history_file, chat_id, account):
    with closing(open_history(history_file)) as connection:
        rows = connection.execute(
            "SELECT messages.role, messages.text, messages.file_report, messages.files FROM messages"
            " JOIN chats ON chats.id = messages.chat_id"
            " WHERE messages.chat_id = ? AND chats.account = ? ORDER BY messages.id",
            (chat_id, account),
        ).fetchall()
    return [read_message_row(row) for row in rows]


def rename_chat(history_file, chat_id, account, title):
    if not chat_exists(history_file, chat_id, account):
        return False
    with closing(open_history(history_file)) as connection, connection:
        connection.execute(
            "UPDATE chats SET title = ? WHERE id = ? AND account = ?", (title, chat_id, account)
        )
    return True


def delete_chat(history_file, chat_id, account):
    if not chat_exists(history_file, chat_id, account):
        return False
    with closing(open_history(history_file)) as connection, connection:
        cursor = connection.execute(
            "DELETE FROM chats WHERE id = ? AND account = ?", (chat_id, account)
        )
        if cursor.rowcount:
            connection.execute("DELETE FROM messages WHERE chat_id = ?", (chat_id,))
    return cursor.rowcount > 0


def messages_before_now(history_file, chat_id, account):
    return load_messages(history_file, chat_id, account)[:-1]
