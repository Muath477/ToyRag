import asyncio
from contextlib import closing

import sqlite_vec

from app.embedder import BATCH_SIZE, EmbedTooSlow, TextRefused, embed_texts
from app.knowledge_store import open_knowledge

BATCH_LIMIT = 64
WORDS_ONLY = 2
SAMPLE_TEXT = "سلام"


def waiting_chunks(knowledge_file):
    with closing(open_knowledge(knowledge_file)) as connection:
        rows = connection.execute(
            "SELECT id, account, text FROM chunks WHERE embedded = 0 ORDER BY id DESC LIMIT ?",
            (BATCH_LIMIT,),
        ).fetchall()
    return [dict(row) for row in rows]


def save_vector(connection, chunk, vector):
    if not connection.execute(
        "SELECT id FROM chunks WHERE id = ? AND account = ? AND text = ?",
        (chunk["id"], chunk["account"], chunk["text"]),
    ).fetchone():
        return
    connection.execute("DELETE FROM chunk_vectors WHERE chunk_id = ?", (chunk["id"],))
    connection.execute(
        "INSERT INTO chunk_vectors (chunk_id, embedding, account) VALUES (?, ?, ?)",
        (chunk["id"], sqlite_vec.serialize_float32(vector), chunk["account"]),
    )
    connection.execute("UPDATE chunks SET embedded = 1 WHERE id = ?", (chunk["id"],))


def save_vectors(knowledge_file, chunks, vectors):
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        connection.execute("BEGIN IMMEDIATE")
        for chunk, vector in zip(chunks, vectors):
            save_vector(connection, chunk, vector)


def keep_words_only(knowledge_file, chunks):
    with closing(open_knowledge(knowledge_file)) as connection, connection:
        for chunk in chunks:
            connection.execute("UPDATE chunks SET embedded = ? WHERE id = ?", (WORDS_ONLY, chunk["id"]))


async def embed_and_save(knowledge_file, chunks):
    vectors = await embed_texts([chunk["text"] for chunk in chunks])
    await asyncio.to_thread(save_vectors, knowledge_file, chunks, vectors)


async def embed_one_by_one(knowledge_file, chunks):
    refused_chunks = []
    for chunk in chunks:
        try:
            await embed_and_save(knowledge_file, [chunk])
        except TextRefused:
            refused_chunks.append(chunk)
    if len(refused_chunks) == len(chunks):
        await embed_texts([SAMPLE_TEXT])
    await asyncio.to_thread(keep_words_only, knowledge_file, refused_chunks)


async def embed_waiting_chunks(knowledge_file):
    chunks = await asyncio.to_thread(waiting_chunks, knowledge_file)
    for start in range(0, len(chunks), BATCH_SIZE):
        batch = chunks[start:start + BATCH_SIZE]
        try:
            await embed_and_save(knowledge_file, batch)
        except (TextRefused, EmbedTooSlow):
            await embed_one_by_one(knowledge_file, batch)
    return len(chunks)
