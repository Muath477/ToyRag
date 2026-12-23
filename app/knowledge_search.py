import asyncio
from contextlib import closing

import sqlite_vec

from app import settings
from app.arabic_text import write_search_query
from app.embedder import EmbedError, embed_question
from app.knowledge_store import open_knowledge
from app.past_talk import asks_about_past
from app.source_budget import pick_sources

LIST_SIZE = 20
RRF_K = 60
LONE_RANK_LIMIT = 10
NO_CHATS = (
    " AND chunk_id IN (SELECT chunks.id FROM chunks JOIN sources ON sources.id = chunks.source_id"
    " WHERE sources.kind != 'chat')"
)


def keyword_ranks(connection, account, question, with_chats=True):
    search_query = write_search_query(question)
    if not search_query:
        return []
    rows = connection.execute(
        "SELECT chunks.id FROM chunk_words JOIN chunks ON chunks.id = chunk_words.rowid"
        " JOIN sources ON sources.id = chunks.source_id"
        " WHERE chunk_words MATCH ? AND chunks.account = ? AND (? OR sources.kind != 'chat')"
        " ORDER BY rank LIMIT ?",
        (search_query, account, with_chats, LIST_SIZE),
    ).fetchall()
    return [row["id"] for row in rows]


def vector_ranks(connection, account, vector, with_chats=True):
    chat_filter = "" if with_chats else NO_CHATS
    rows = connection.execute(
        "SELECT chunk_id FROM chunk_vectors WHERE embedding MATCH ? AND k = ? AND account = ?"
        f"{chat_filter} ORDER BY distance",
        (sqlite_vec.serialize_float32(vector), LIST_SIZE, account),
    ).fetchall()
    return [row["chunk_id"] for row in rows]


def merge_ranks(rank_lists):
    scores = {}
    seen_in = {}
    for ranks in rank_lists:
        for place, chunk_id in enumerate(ranks, start=1):
            scores[chunk_id] = scores.get(chunk_id, 0) + 1 / (RRF_K + place)
            seen_in.setdefault(chunk_id, []).append(place)
    kept = [chunk_id for chunk_id, places in seen_in.items()
            if len(places) > 1 or places[0] <= LONE_RANK_LIMIT]
    return sorted(kept, key=lambda chunk_id: -scores[chunk_id])


def load_chunks(connection, chunk_ids):
    chunks = []
    for chunk_id in chunk_ids:
        row = connection.execute(
            "SELECT chunks.id, chunks.text, chunks.source_id, sources.title, sources.kind,"
            " sources.ref FROM chunks JOIN sources ON sources.id = chunks.source_id"
            " WHERE chunks.id = ?",
            (chunk_id,),
        ).fetchone()
        if row:
            chunks.append(dict(row))
    return chunks


def search_knowledge(knowledge_file, account, question, vector, with_chats=True):
    with closing(open_knowledge(knowledge_file)) as connection:
        rank_lists = [keyword_ranks(connection, account, question, with_chats)]
        if vector is not None:
            rank_lists.append(vector_ranks(connection, account, vector, with_chats))
        return load_chunks(connection, merge_ranks(rank_lists))


async def question_vector(question):
    try:
        return await embed_question(question)
    except EmbedError:
        return None


async def find_chunks(account, question, with_chats=True):
    vector = await question_vector(question)
    return await asyncio.to_thread(
        search_knowledge, settings.KNOWLEDGE_FILE, account, question, vector, with_chats
    )


async def find_sources(account, question, chat_id, attached=()):
    if not question.strip():
        return list(attached)
    chunks = await find_chunks(account, question, asks_about_past(question))
    return pick_sources(chunks, chat_id, attached)
