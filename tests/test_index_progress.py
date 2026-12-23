import asyncio
import threading
import time

import pytest

from app import index_worker, knowledge_vectors, settings
from app.chat_files import chat_files_collection
from app.embedder import EmbedTooSlow, ModelMissing, TextRefused
from app.index_trouble import clear_trouble
from app.index_worker import FAILED_PAUSE_SECONDS, embed_once
from app.knowledge_files import add_file, list_files
from app.knowledge_search import find_sources
from tests.fake_embedder import DIMENSIONS, word_vector


@pytest.fixture(autouse=True)
def clean_start(monkeypatch):
    monkeypatch.setattr(settings, "EMBED_DIMENSIONS", DIMENSIONS)
    clear_trouble()
    yield
    clear_trouble()


def save_words(count, extra=""):
    collection_id = chat_files_collection("")
    text = "\n\n".join(f"part {number} " + "word " * 170 for number in range(count)) + extra
    add_file(settings.KNOWLEDGE_FILE, "", collection_id, {"name": "a.txt", "text": text, "size": 1})
    return collection_id


def file_state(collection_id):
    return list_files(settings.KNOWLEDGE_FILE, "", collection_id)[0]


def answer_with(monkeypatch, check_texts):
    async def embed(texts):
        check_texts(texts)
        return [word_vector(text) for text in texts]

    monkeypatch.setattr(knowledge_vectors, "embed_texts", embed)


def test_a_slow_model_still_gets_there_one_piece_at_a_time(monkeypatch):
    def only_one(texts):
        if len(texts) > 1:
            raise EmbedTooSlow("slow")

    answer_with(monkeypatch, only_one)
    collection_id = save_words(20)
    asyncio.run(embed_once())
    assert file_state(collection_id)["status"] == "ready"


def test_one_refused_piece_does_not_block_the_rest(monkeypatch):
    def refuse_poison(texts):
        if any("poison" in text for text in texts):
            raise TextRefused("bad text")

    answer_with(monkeypatch, refuse_poison)
    collection_id = save_words(5, "\n\npoison")
    asyncio.run(embed_once())
    assert file_state(collection_id)["status"] == "ready"


def test_a_missing_model_shows_its_name_then_clears(monkeypatch):
    def missing(texts):
        raise ModelMissing("no model")

    answer_with(monkeypatch, missing)
    collection_id = save_words(2)
    assert asyncio.run(embed_once()) == FAILED_PAUSE_SECONDS
    assert settings.EMBED_MODEL in file_state(collection_id)["reason"]
    answer_with(monkeypatch, len)
    asyncio.run(embed_once())
    assert file_state(collection_id) | {"id": 0, "size": 0} == {
        "id": 0, "name": "a.txt", "size": 0, "status": "ready", "reason": ""}


def test_a_stuck_model_does_not_hold_the_question(monkeypatch):
    async def hang(client, texts):
        await asyncio.sleep(30)

    monkeypatch.setattr("app.embedder.embed_batch", hang)
    monkeypatch.setattr("app.embedder.QUESTION_SECONDS", 0.1)
    save_words(1, " deposit")
    started = time.monotonic()
    assert asyncio.run(find_sources("", "deposit", 0))[0]["title"] == "a.txt"
    assert time.monotonic() - started < 5


def test_backfill_runs_off_the_event_loop(monkeypatch):
    threads = []
    monkeypatch.setattr(index_worker, "backfill_knowledge", lambda: threads.append(threading.current_thread()))
    index_worker.ask_for_backfill()
    asyncio.run(index_worker.run_wanted_backfill())
    asyncio.run(index_worker.run_wanted_backfill())
    assert len(threads) == 1
    assert threads[0] is not threading.main_thread()


def test_many_chat_uploads_at_once_make_one_collection():
    found = []
    threads = [threading.Thread(target=lambda: found.append(chat_files_collection(""))) for _ in range(6)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    assert len(found) == 6 and len(set(found)) == 1
