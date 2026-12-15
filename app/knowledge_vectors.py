from contextlib import closing

import sqlite_vec

from app.embedder import embed_texts
from app.knowledge_store import open_knowledge

BATCH_LIMIT = 64


def waiting_chunks(knowledge_file):
    with closing(open_knowledge(knowledge_file)) as connection:
        rows = connection.execute(
            "SELECT id, account, text FROM chunks WHERE embedded = 0 ORDER BY id LIMIT ?",
            (BATCH_LIMIT,),
        ).fetchall()
    return [dict(row) for row in rows]


def save_vector(connection, chunk, vector):
    if not connection.execute("SELECT id FROM chunks WHERE id = ?", (chunk["id"],)).fetchone():
        return
    connection.execute("DELETE FROM chunk_vectors WHERE chunk_id = ?", (chunk["id"],))
    connection.execute(
        "INSERT INTO chunk_vectors (chunk_id, embedding, account) VALUES (?, ?, ?)",
        (chunk["id"], sqlite_vec.serialize_float32(vector), chunk["account"]),
    )
    connection.execute("UPDATE chunks SET embedded = 1 WHERE id = ?", (chunk["id"],))


def save_vectors(knowledge_file, chunks, vectors):
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        for chunk, vector in zip(chunks, vectors):
            save_vector(connection, chunk, vector)


async def embed_waiting_chunks(knowledge_file):
    chunks = waiting_chunks(knowledge_file)
    if chunks:
        vectors = await embed_texts([chunk["text"] for chunk in chunks])
        save_vectors(knowledge_file, chunks, vectors)
    return len(chunks)
