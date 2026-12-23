import hashlib
import time
from contextlib import closing

from app.index_trouble import index_trouble
from app.knowledge_collections import CollectionError, owns_collection
from app.knowledge_sources import add_chunks, remove_rows, write_pieces
from app.knowledge_store import open_knowledge


def file_status(connection, account, file_id):
    row = connection.execute(
        "SELECT COUNT(chunks.id) AS total, COALESCE(SUM(chunks.embedded = 0), 0) AS waiting FROM chunks"
        " JOIN sources ON sources.id = chunks.source_id"
        " WHERE sources.account = ? AND sources.kind = 'file' AND sources.ref = ?",
        (account, str(file_id)),
    ).fetchone()
    return "ready" if row["total"] and not row["waiting"] else "indexing"


def describe_file(connection, account, row):
    status = file_status(connection, account, row["id"])
    reason = index_trouble() if status == "indexing" else ""
    return {"id": row["id"], "name": row["name"], "size": row["size"], "status": status, "reason": reason}


def list_files(knowledge_file, account, collection_id):
    with closing(open_knowledge(knowledge_file)) as connection:
        if not owns_collection(connection, account, collection_id):
            raise CollectionError("المجموعة مو موجودة.")
        rows = connection.execute(
            "SELECT * FROM files WHERE collection_id = ? ORDER BY id DESC", (collection_id,)
        ).fetchall()
        return [describe_file(connection, account, row) for row in rows]


def save_file_rows(connection, account, collection_id, upload):
    cursor = connection.execute(
        "INSERT INTO files (account, collection_id, name, hash, size, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (account, collection_id, upload["name"], upload["hash"], upload["size"], time.time()),
    )
    file_id = cursor.lastrowid
    source = connection.execute(
        "INSERT INTO sources (account, kind, ref, title, created_at) VALUES (?, 'file', ?, ?, ?)",
        (account, str(file_id), upload["name"], time.time()),
    )
    add_chunks(connection, source.lastrowid, account, upload["pieces"])
    return file_id


def add_file(knowledge_file, account, collection_id, upload):
    upload["hash"] = hashlib.sha256(upload["text"].encode()).hexdigest()
    upload["pieces"] = write_pieces(upload["text"])
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        connection.execute("PRAGMA cache_spill = OFF")
        connection.execute("BEGIN IMMEDIATE")
        if not owns_collection(connection, account, collection_id):
            raise CollectionError("المجموعة مو موجودة.")
        same = connection.execute(
            "SELECT * FROM files WHERE collection_id = ? AND hash = ?", (collection_id, upload["hash"])
        ).fetchone()
        if same:
            return describe_file(connection, account, same), False
        file_id = save_file_rows(connection, account, collection_id, upload)
        row = connection.execute("SELECT * FROM files WHERE id = ?", (file_id,)).fetchone()
        return describe_file(connection, account, row), True


def delete_file(knowledge_file, account, file_id):
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        row = connection.execute(
            "SELECT id FROM files WHERE id = ? AND account = ?", (file_id, account)
        ).fetchone()
        if row is None:
            return False
        remove_rows(connection, account, "file", str(file_id))
        connection.execute("DELETE FROM files WHERE id = ?", (file_id,))
    return True
