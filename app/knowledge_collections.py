import time
from contextlib import closing

from app.knowledge_sources import remove_rows
from app.knowledge_store import open_knowledge

MAX_NAME_LENGTH = 60


class CollectionError(Exception):
    pass


def owns_collection(connection, account, collection_id):
    row = connection.execute(
        "SELECT id FROM collections WHERE id = ? AND account = ?", (collection_id, account)
    ).fetchone()
    return row is not None


def list_collections(knowledge_file, account):
    with closing(open_knowledge(knowledge_file)) as connection:
        rows = connection.execute(
            "SELECT collections.id, collections.name, COUNT(files.id) AS fileCount FROM collections"
            " LEFT JOIN files ON files.collection_id = collections.id"
            " WHERE collections.account = ? GROUP BY collections.id ORDER BY collections.id",
            (account,),
        ).fetchall()
    return [dict(row) for row in rows]


def add_collection(knowledge_file, account, name):
    name = name.strip()
    if not name or len(name) > MAX_NAME_LENGTH:
        raise CollectionError(f"اكتب اسم للمجموعة، بحد أقصى {MAX_NAME_LENGTH} حرف.")
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO collections (account, name, created_at) VALUES (?, ?, ?)",
            (account, name, time.time()),
        )
    return {"id": cursor.lastrowid, "name": name, "fileCount": 0}


def delete_collection(knowledge_file, account, collection_id):
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        if not owns_collection(connection, account, collection_id):
            return False
        file_ids = [row["id"] for row in connection.execute(
            "SELECT id FROM files WHERE collection_id = ?", (collection_id,)
        )]
        for file_id in file_ids:
            remove_rows(connection, account, "file", str(file_id))
        connection.execute("DELETE FROM files WHERE collection_id = ?", (collection_id,))
        connection.execute("DELETE FROM collections WHERE id = ?", (collection_id,))
    return True
