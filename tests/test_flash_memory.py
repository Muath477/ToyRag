import pytest

from app import settings
from app.account_memory import list_memories, remember_learned
from app.flash_memory import build_learn_prompt, learn_from_exchange, read_facts, worth_learning


def test_short_messages_are_not_worth_learning():
    assert not worth_learning("اوك")
    assert worth_learning("اسمي معاذ وأشتغل على منصة محلية")


def test_facts_are_read_as_clean_lines():
    reply = "- معلومة: اسمه معاذ\n2. معلومة: يبني منصة Toyrag\n\n**معلومة:** يحب الردود القصيرة\nمعلومة: زائدة"
    assert read_facts(reply) == ["اسمه معاذ", "يبني منصة Toyrag", "يحب الردود القصيرة"]


def test_nothing_worth_keeping_gives_no_facts():
    for reply in ["لا شيء", "nothing", "N/A", "لا يوجد شيء يستحق الحفظ", "ما فيه شي", "إليك ما يستحق التذكر:"]:
        assert read_facts(reply) == []
        assert read_facts(f"معلومة: {reply}") == []


def test_unmarked_text_from_the_engine_is_not_a_fact():
    assert read_facts("The user has declined to run this tool. DO NOT attempt to call this tool again.") == []
    assert read_facts("تمام، هذا رد عادي.") == []


def test_facts_keep_their_numbers_and_the_word_nothing_inside():
    reply = "معلومة: 3 سنوات خبرة في بايثون\nمعلومة: يفضّل الردود بدون إيموجي ولا شيء زايد"
    assert read_facts(reply) == ["3 سنوات خبرة في بايثون", "يفضّل الردود بدون إيموجي ولا شيء زايد"]


def test_only_the_user_words_go_into_the_learn_prompt():
    assert "<message>\nاسمي معاذ\n</message>" in build_learn_prompt("اسمي معاذ")


def test_a_learned_fact_is_saved_once(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "MEMORY_FILE", str(tmp_path / "memory.db"))
    assert remember_learned(settings.MEMORY_FILE, "muath", "يبني منصة Toyrag")
    assert remember_learned(settings.MEMORY_FILE, "muath", "يبني  منصة   Toyrag") is None
    saved = list_memories(settings.MEMORY_FILE, "muath")
    assert [memory["source"] for memory in saved] == ["learned"]


@pytest.mark.anyio
async def test_learning_is_skipped_when_it_is_turned_off(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "MEMORY_FILE", str(tmp_path / "memory.db"))
    monkeypatch.setattr(settings, "FLASH_MEMORY_ON", False)
    assert await learn_from_exchange(None, "muath", "اسمي معاذ وأبني منصة", "أهلاً") == []
