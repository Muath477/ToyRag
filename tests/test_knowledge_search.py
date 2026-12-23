import asyncio

import pytest

from app import settings
from app.knowledge_search import find_sources, merge_ranks, search_knowledge
from app.knowledge_sources import delete_sources, save_source
from app.knowledge_vectors import embed_waiting_chunks
from tests.fake_embedder import DIMENSIONS, run_embed_stub, word_vector

ALI = "ali@example.com"
SARA = "sara@example.com"


@pytest.fixture
def embed_stub(monkeypatch):
    monkeypatch.setattr(settings, "EMBED_DIMENSIONS", DIMENSIONS)
    with run_embed_stub() as (seen_bodies, address):
        monkeypatch.setattr(settings, "OLLAMA_URL", address)
        yield seen_bodies


def add_text(account, ref, title, text, kind="file"):
    source = {"kind": kind, "ref": ref, "title": title, "text": text}
    return save_source(settings.KNOWLEDGE_FILE, account, source)


def titles(chunks):
    return [chunk["title"] for chunk in chunks]


def test_arabic_words_match_after_normalizing(embed_stub):
    add_text(ALI, "1", "school", "زرنا المدرسة الجديدة أمس")
    found = search_knowledge(settings.KNOWLEDGE_FILE, ALI, "وين المدرسه؟", None)
    assert titles(found) == ["school"]


def test_search_never_crosses_accounts(embed_stub):
    add_text(ALI, "1", "ali plan", "the mudwall sensor plan")
    add_text(SARA, "1", "sara plan", "the mudwall sensor plan")
    asyncio.run(embed_waiting_chunks(settings.KNOWLEDGE_FILE))
    vector = word_vector("mudwall sensor")
    assert titles(search_knowledge(settings.KNOWLEDGE_FILE, SARA, "mudwall sensor", vector)) == ["sara plan"]


def test_vectors_find_what_words_miss(embed_stub):
    add_text(ALI, "1", "camry", "camry 2024 toyota")
    asyncio.run(embed_waiting_chunks(settings.KNOWLEDGE_FILE))
    found = search_knowledge(settings.KNOWLEDGE_FILE, ALI, "zzz", word_vector("camry toyota"))
    assert titles(found) == ["camry"]


def test_deleted_source_is_gone_from_both_searches(embed_stub):
    add_text(ALI, "7:1", "old chat", "secret mudwall words", kind="chat")
    asyncio.run(embed_waiting_chunks(settings.KNOWLEDGE_FILE))
    delete_sources(settings.KNOWLEDGE_FILE, ALI, "chat", 7)
    vector = word_vector("secret mudwall")
    assert search_knowledge(settings.KNOWLEDGE_FILE, ALI, "secret mudwall", vector) == []


def test_question_gets_the_instruction_and_documents_do_not(embed_stub):
    add_text(ALI, "1", "camry", "camry 2024 toyota")
    asyncio.run(embed_waiting_chunks(settings.KNOWLEDGE_FILE))
    sources = asyncio.run(find_sources(ALI, "camry price", 0))
    assert [source["title"] for source in sources] == ["camry"]
    assert not embed_stub[0]["input"][0].startswith("Instruct:")
    assert embed_stub[1]["input"][0].startswith("Instruct:")


def test_search_works_without_ollama(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    add_text(ALI, "1", "camry", "camry 2024 toyota")
    sources = asyncio.run(find_sources(ALI, "camry price", 0))
    assert [source["number"] for source in sources] == [1]


def test_merge_puts_shared_results_first_and_drops_weak_lone_ones():
    keyword = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    vector = [11, 20]
    assert merge_ranks([keyword, vector])[:2] == [11, 1]
    assert 20 in merge_ranks([keyword, vector])
    assert 10 in merge_ranks([keyword]) and 11 not in merge_ranks([keyword])


def test_a_word_is_found_whatever_its_prefix():
    add_text(ALI, "1", "trip", "موعد الرحلة إلى أبها يوم الخميس، يلتزم بسداد المبلغ")
    for word in ("رحلة", "للرحلة", "بالرحلة", "والخميس", "خميس", "السداد", "سداد", "مبلغ", "لأبها"):
        assert titles(search_knowledge(settings.KNOWLEDGE_FILE, ALI, word, None)) == ["trip"], word
    assert search_knowledge(settings.KNOWLEDGE_FILE, ALI, "مطار", None) == []
