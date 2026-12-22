import asyncio

import pytest

from app import settings
from app.knowledge_search import find_sources, vector_ranks
from app.knowledge_sources import save_source
from app.knowledge_store import open_knowledge
from app.past_talk import asks_about_past


@pytest.mark.parametrize("text", [
    "وش قلت لك قبل عن السيارة", "ارجع للمحادثة السابقة", "وش قررنا بخصوص المشروع؟", "وش سوينا أمس",
    "what did we decide about the db?", "do you remember my car",
])
def test_talk_about_the_past_is_noticed(text):
    assert asks_about_past(text)


@pytest.mark.parametrize("text", [
    "سو لي عرض تقديمي عن الطاقة", "لخص الفصل الخامس", "أفكار مسابقة", "سو ملف بايثون", "make a file",
])
def test_new_work_is_not_about_the_past(text):
    assert not asks_about_past(text)


def save_text(kind, ref, text):
    save_source(settings.KNOWLEDGE_FILE, "", {"kind": kind, "ref": ref, "title": ref, "text": text})


def test_many_old_chats_do_not_push_a_file_out():
    save_text("file", "notes", "the falcon notes are long and talk about many other things as well")
    for number in range(30):
        save_text("chat", f"9:{number}", "falcon")
    sources = asyncio.run(find_sources("", "falcon", 0))
    assert [source["kind"] for source in sources] == ["file"]


def test_the_vector_search_without_chats_runs():
    vector = [0.1] * settings.EMBED_DIMENSIONS
    connection = open_knowledge(settings.KNOWLEDGE_FILE)
    assert vector_ranks(connection, "", vector, with_chats=False) == []
    connection.close()
