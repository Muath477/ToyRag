import pytest

from app import settings
from app.account_memory import list_memories, remember_learned
from app.flash_memory import build_learn_prompt, learn_from_exchange, read_facts, worth_learning


def test_short_messages_are_not_worth_learning():
    assert not worth_learning("اوك")
    assert worth_learning("اسمي معاذ وأشتغل على منصة محلية")


def test_facts_are_read_as_clean_lines():
    reply = "- اسمه معاذ\n2. يبني منصة Toyrag\n\nيحب الردود القصيرة\nسطر زائد"
    assert read_facts(reply) == ["اسمه معاذ", "يبني منصة Toyrag", "يحب الردود القصيرة"]


def test_nothing_worth_keeping_gives_no_facts():
    assert read_facts("لا شيء") == []
    assert read_facts("nothing") == []


def test_the_exchange_goes_into_the_learn_prompt():
    prompt = build_learn_prompt("اسمي معاذ", "أهلاً معاذ")
    assert "اسمي معاذ" in prompt and "أهلاً معاذ" in prompt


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
