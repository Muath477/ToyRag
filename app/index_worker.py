import asyncio
import sqlite3

from app import settings
from app.embedder import EmbedError
from app.knowledge_backfill import backfill_knowledge
from app.knowledge_vectors import embed_waiting_chunks

BUSY_PAUSE_SECONDS = 1
IDLE_PAUSE_SECONDS = 10
FAILED_PAUSE_SECONDS = 60


async def embed_once():
    try:
        count = await embed_waiting_chunks(settings.KNOWLEDGE_FILE)
    except (EmbedError, sqlite3.Error):
        return FAILED_PAUSE_SECONDS
    return BUSY_PAUSE_SECONDS if count else IDLE_PAUSE_SECONDS


async def keep_indexing():
    try:
        backfill_knowledge()
    except sqlite3.Error:
        pass
    while True:
        await asyncio.sleep(await embed_once())
