import asyncio
import sqlite3
from contextlib import closing

from app import settings
from app.knowledge_store import open_knowledge
from app.source_budget import TOKEN_BUDGET, count_tokens, write_source

FILE_LIMIT = 10
PIECES_PER_FILE = 6
LETTERS_PER_TOKEN = 3
LONG_FILES_BUDGET = 1400
PART_MARK = " (أوله بس)"


def read_file_ids(message):
    file_ids = message.get("files")
    if not isinstance(file_ids, list):
        return []
    kept = []
    for file_id in file_ids:
        if type(file_id) is int and 0 < file_id < 2**63 and file_id not in kept:
            kept.append(file_id)
    return kept[:FILE_LIMIT]


def name_attached(account, file_ids):
    marks = ", ".join("?" for _ in file_ids)
    try:
        with closing(open_knowledge(settings.KNOWLEDGE_FILE)) as connection:
            rows = connection.execute(
                f"SELECT id, name, size FROM files WHERE account = ? AND id IN ({marks})", (account, *file_ids)
            ).fetchall()
    except sqlite3.Error:
        return []
    return [{"id": row["id"], "name": row["name"], "size": row["size"], "status": "ready"} for row in rows]


def load_first_pieces(connection, account, file_id):
    rows = connection.execute(
        "SELECT chunks.id, chunks.text, chunks.source_id, sources.title, sources.kind FROM chunks"
        " JOIN sources ON sources.id = chunks.source_id"
        " WHERE sources.account = ? AND sources.kind = 'file' AND sources.ref = ?"
        " ORDER BY chunks.position LIMIT ?",
        (account, str(file_id), PIECES_PER_FILE + 1),
    ).fetchall()
    return [dict(row) for row in rows]


def take_pieces(pieces, tokens_for_file):
    taken = []
    used_tokens = 0
    for piece in pieces[:PIECES_PER_FILE]:
        used_tokens += count_tokens(piece["text"])
        if used_tokens > tokens_for_file:
            break
        taken.append(piece)
    if pieces and not taken:
        taken.append({**pieces[0], "text": pieces[0]["text"][:tokens_for_file * LETTERS_PER_TOKEN]})
    return taken


def pick_budget(files_pieces):
    all_tokens = sum(count_tokens(piece["text"]) for pieces in files_pieces for piece in pieces)
    return TOKEN_BUDGET if all_tokens <= TOKEN_BUDGET else LONG_FILES_BUDGET


def pick_attached(files_pieces):
    picked = []
    tokens_left = pick_budget(files_pieces)
    for place, pieces in enumerate(files_pieces):
        files_left = len(files_pieces) - place
        taken = take_pieces(pieces, tokens_left // files_left)
        tokens_left -= sum(count_tokens(piece["text"]) for piece in taken)
        is_whole = [piece["text"] for piece in taken] == [piece["text"] for piece in pieces]
        for piece in taken:
            if not is_whole:
                piece["title"] += PART_MARK
            picked.append(write_source(len(picked) + 1, piece))
    return picked


def load_attached(account, file_ids):
    with closing(open_knowledge(settings.KNOWLEDGE_FILE)) as connection:
        files_pieces = [load_first_pieces(connection, account, file_id) for file_id in file_ids]
    return pick_attached([pieces for pieces in files_pieces if pieces])


async def read_attached_sources(account, file_ids):
    if not file_ids:
        return []
    try:
        return await asyncio.to_thread(load_attached, account, file_ids)
    except sqlite3.Error:
        return []
