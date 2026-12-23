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


def write_pieces(text):
    return [(piece, normalize_text(piece)) for piece in cut_text(text)]


def add_chunks(connection, source_id, account, pieces):
    for position, (chunk_text, search_text) in enumerate(pieces):
        connection.execute(
            "INSERT INTO chunks (source_id, account, position, text, search_text)"
            " VALUES (?, ?, ?, ?, ?)",
            (source_id, account, position, chunk_text, search_text),
        )


def save_source_rows(connection, account, source, pieces):
    remove_rows(connection, account, source["kind"], source["ref"])
    cursor = connection.execute(
        "INSERT INTO sources (account, kind, ref, title, created_at) VALUES (?, ?, ?, ?, ?)",
        (account, source["kind"], source["ref"], source["title"], time.time()),
    )
    add_chunks(connection, cursor.lastrowid, account, pieces)
    return cursor.lastrowid


def save_source(knowledge_file, account, source):
    pieces = write_pieces(source["text"])
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        connection.execute("BEGIN IMMEDIATE")
        return save_source_rows(connection, account, source, pieces)


def save_sources(knowledge_file, items):
    ready = [(item, write_pieces(item["source"]["text"])) for item in items]
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        connection.execute("BEGIN IMMEDIATE")
        for item, pieces in ready:
            save_source_rows(connection, item["account"], item["source"], pieces)


def delete_sources(knowledge_file, account, kind, ref):
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        remove_rows(connection, account, kind, str(ref))


def saved_refs(knowledge_file, account, kind):
    with closing(open_knowledge(knowledge_file)) as connection:
        rows = connection.execute(
            "SELECT ref FROM sources WHERE account = ? AND kind = ?", (account, kind)
        ).fetchall()
    return {row["ref"] for row in rows}
