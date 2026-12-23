import time
from contextlib import closing

from app import settings
from app.knowledge_store import open_knowledge

CHAT_FILES_NAME = "ملفات المحادثة"


def chat_files_collection(account):
    with closing(open_knowledge(settings.KNOWLEDGE_FILE)) as connection, connection:
        connection.execute(
            "INSERT INTO collections (account, name, created_at) SELECT ?, ?, ? WHERE NOT EXISTS"
            " (SELECT id FROM collections WHERE account = ? AND name = ?)",
            (account, CHAT_FILES_NAME, time.time(), account, CHAT_FILES_NAME),
        )
        row = connection.execute(
            "SELECT MIN(id) AS id FROM collections WHERE account = ? AND name = ?",
            (account, CHAT_FILES_NAME),
        ).fetchone()
    return row["id"]
