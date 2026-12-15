import re
import sqlite3
from contextlib import closing

from app.chat_history import open_history

RESULT_LIMIT = 4
SNIPPET_LENGTH = 300
WORD_LIMIT = 12
COMMON_WORDS = {
    "الحين", "ابغى", "ابغاك", "ابي", "ابيك", "كيف", "عشان", "هذا", "هذي", "اللي",
    "انت", "انا", "على", "وش", "ايش", "مثل", "كذا", "the", "and", "you", "for", "with",
}


def pick_search_words(text):
    words = []
    for word in re.findall(r"\w{3,}", text.lower()):
        if word not in COMMON_WORDS and word not in words and not word.isdigit():
            words.append(word)
    return words[:WORD_LIMIT]


def update_search_index(connection):
    connection.execute("CREATE VIRTUAL TABLE IF NOT EXISTS message_search USING fts5(text)")
    connection.execute(
        "INSERT INTO message_search (rowid, text) SELECT id, text FROM messages"
        " WHERE id > (SELECT IFNULL(MAX(rowid), 0) FROM message_search)"
    )


def search_rows(connection, words, chat_id, account):
    search_text = " OR ".join(f'"{word}"*' for word in words)
    return connection.execute(
        "SELECT messages.role, messages.text, chats.title FROM message_search"
        " JOIN messages ON messages.id = message_search.rowid"
        " JOIN chats ON chats.id = messages.chat_id"
        " WHERE message_search MATCH ? AND messages.chat_id != ? AND chats.account = ?"
        " ORDER BY rank LIMIT ?",
        (search_text, chat_id, account, RESULT_LIMIT),
    ).fetchall()


def find_related_messages(history_file, text, chat_id, account):
    words = pick_search_words(text)
    if not words:
        return []
    try:
        with closing(open_history(history_file)) as connection, connection:
            update_search_index(connection)
            rows = search_rows(connection, words, chat_id, account)
    except sqlite3.Error:
        return []
    return [{"title": row["title"], "role": row["role"], "text": row["text"][:SNIPPET_LENGTH]} for row in rows]
