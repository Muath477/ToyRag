import asyncio
import sqlite3
import threading

from app import settings
from app.embedder import EmbedError
from app.index_trouble import clear_trouble, note_trouble
from app.knowledge_backfill import backfill_knowledge
from app.knowledge_vectors import embed_waiting_chunks

BUSY_PAUSE_SECONDS = 1
IDLE_PAUSE_SECONDS = 10
FAILED_PAUSE_SECONDS = 60
backfill_wanted = threading.Event()


def ask_for_backfill():
    backfill_wanted.set()


async def run_wanted_backfill():
    if not backfill_wanted.is_set():
        return
    backfill_wanted.clear()
    try:
        await asyncio.to_thread(backfill_knowledge)
    except sqlite3.Error:
        ask_for_backfill()


async def embed_once():
    try:
        count = await embed_waiting_chunks(settings.KNOWLEDGE_FILE)
    except EmbedError as problem:
        note_trouble(problem)
        return FAILED_PAUSE_SECONDS
    except sqlite3.Error:
        return FAILED_PAUSE_SECONDS
    clear_trouble()
    return BUSY_PAUSE_SECONDS if count else IDLE_PAUSE_SECONDS


async def keep_indexing():
    ask_for_backfill()
    while True:
        await run_wanted_backfill()
        await asyncio.sleep(await embed_once())
