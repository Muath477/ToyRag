import time
from contextlib import closing

from app.arabic_text import normalize_text
from app.chunk_cutter import cut_text
from app.knowledge_store import open_knowledge


def remove_rows(connection, account, kind, ref):
    source_ids = [row["id"] for row in connection.execute(
        "SELECT id FROM sources WHERE account = ? AND kind = ? AND (ref = ? OR ref LIKE ?)",
        (account, kind, ref, f"{ref}:%"),
    )]
    for source_id in source_ids:
        connection.execute("DELETE FROM chunks WHERE source_id = ?", (source_id,))
        connection.execute("DELETE FROM sources WHERE id = ?", (source_id,))


def add_chunks(connection, source_id, account, text):
    for position, chunk_text in enumerate(cut_text(text)):
        connection.execute(
            "INSERT INTO chunks (source_id, account, position, text, search_text)"
            " VALUES (?, ?, ?, ?, ?)",
            (source_id, account, position, chunk_text, normalize_text(chunk_text)),
        )


def save_source(knowledge_file, account, source):
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        remove_rows(connection, account, source["kind"], source["ref"])
        cursor = connection.execute(
            "INSERT INTO sources (account, kind, ref, title, created_at) VALUES (?, ?, ?, ?, ?)",
            (account, source["kind"], source["ref"], source["title"], time.time()),
        )
        add_chunks(connection, cursor.lastrowid, account, source["text"])
    return cursor.lastrowid


def delete_sources(knowledge_file, account, kind, ref):
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        remove_rows(connection, account, kind, str(ref))


def saved_refs(knowledge_file, account, kind):
    with closing(open_knowledge(knowledge_file)) as connection:
        rows = connection.execute(
            "SELECT ref FROM sources WHERE account = ? AND kind = ?", (account, kind)
        ).fetchall()
    return {row["ref"] for row in rows}
