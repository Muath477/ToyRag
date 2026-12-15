import asyncio

import pytest

from app import settings
from app.account_memory import add_memory
from app.chat_history import create_chat, save_message
from app.embedder import EmbedError, embed_texts
from app.index_worker import FAILED_PAUSE_SECONDS, IDLE_PAUSE_SECONDS, embed_once
from app.knowledge_backfill import backfill_knowledge
from app.knowledge_search import search_knowledge
from tests.fake_embedder import DIMENSIONS, run_embed_stub


@pytest.fixture
def embed_stub(monkeypatch):
    monkeypatch.setattr(settings, "EMBED_DIMENSIONS", DIMENSIONS)
    with run_embed_stub() as (seen_bodies, address):
        monkeypatch.setattr(settings, "OLLAMA_URL", address)
        yield seen_bodies


def test_old_chats_and_memories_are_indexed_once():
    chat = create_chat(settings.HISTORY_FILE, "", "trip")
    save_message(settings.HISTORY_FILE, chat["id"], "user", "flight to abha")
    save_message(settings.HISTORY_FILE, chat["id"], "assistant", "booked")
    add_memory(settings.MEMORY_FILE, "", "abha is my home town")
    backfill_knowledge()
    backfill_knowledge()
    found = search_knowledge(settings.KNOWLEDGE_FILE, "", "abha", None)
    assert sorted(chunk["kind"] for chunk in found) == ["chat", "memory"]


def test_worker_embeds_waiting_chunks_in_batches(embed_stub):
    for number in range(20):
        add_memory(settings.MEMORY_FILE, "", f"memory {number}")
    backfill_knowledge()
    assert asyncio.run(embed_once()) == 1
    assert [len(body["input"]) for body in embed_stub] == [16, 4]
    assert asyncio.run(embed_once()) == IDLE_PAUSE_SECONDS


def test_worker_waits_when_ollama_is_down(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    add_memory(settings.MEMORY_FILE, "", "something")
    backfill_knowledge()
    assert asyncio.run(embed_once()) == FAILED_PAUSE_SECONDS


def test_wrong_vector_size_is_an_error(embed_stub, monkeypatch):
    monkeypatch.setattr(settings, "EMBED_DIMENSIONS", 8)
    with pytest.raises(EmbedError):
        asyncio.run(embed_texts(["hello"]))


def test_new_embed_model_marks_every_chunk_for_embedding_again(embed_stub, monkeypatch):
    add_memory(settings.MEMORY_FILE, "", "something")
    backfill_knowledge()
    asyncio.run(embed_once())
    monkeypatch.setattr(settings, "EMBED_MODEL", "embeddinggemma")
    embed_stub.clear()
    asyncio.run(embed_once())
    assert embed_stub[0]["model"] == "embeddinggemma"
