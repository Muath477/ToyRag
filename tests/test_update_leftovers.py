import asyncio

import pytest
from fastapi.testclient import TestClient

from app import knowledge_vectors, settings
from app.account_context import pick_memories
from app.account_memory import remember_learned
from app.arabic_text import write_search_query
from app.attached_files import pick_attached
from app.embedder import TextRefused
from app.engine_notes import is_engine_note
from app.error_text import explain_problem
from app.knowledge_sources import save_source
from app.knowledge_store import open_knowledge
from app.main import app
from app.pdf_reader import clean_pdf_text

EMPTY_NOTE = "The model returned an empty response. Please resend your message to continue."
REFUSED_NOTE = "The provider refused this request. Start again, resending is likely to be refused again."


def test_five_long_files_all_reach_the_model():
    pieces = [[{"id": n, "sourceId": n, "source_id": n, "title": f"f{n}", "kind": "file", "text": "كلمة " * 250}] * 3
              for n in range(5)]
    files = [[dict(piece) for piece in file_pieces] for file_pieces in pieces]
    assert {source["title"][:2] for source in pick_attached(files)} == {"f0", "f1", "f2", "f3", "f4"}


@pytest.mark.parametrize("word, written", [
    ("فاتورة", "الفاتوره"), ("بطاقة", "البطاقه"), ("كهرباء", "الكهرباء"), ("وظيفة", "الوظيفه"), ("المدرسة", "وبالمدرسه"),
])
def test_words_that_start_like_a_prefix_are_found(word, written):
    assert f'"{written}"' in write_search_query(word)


def test_a_vector_never_lands_on_another_text():
    save_source(settings.KNOWLEDGE_FILE, "b", {"kind": "file", "ref": "1", "title": "t", "text": "سر ب"})
    connection = open_knowledge(settings.KNOWLEDGE_FILE)
    row = connection.execute("SELECT id FROM chunks").fetchone()
    vector = [0.1] * settings.EMBED_DIMENSIONS
    knowledge_vectors.save_vector(connection, {"id": row["id"], "account": "a", "text": "نص أ"}, vector)
    assert connection.execute("SELECT COUNT(*) FROM chunk_vectors").fetchone()[0] == 0
    connection.close()


def test_one_refused_text_stops_waiting(monkeypatch):
    async def refuse_bad_text(texts):
        if "bad" in texts[0]:
            raise TextRefused("refused")
        return [[0.1] * settings.EMBED_DIMENSIONS]

    monkeypatch.setattr(knowledge_vectors, "embed_texts", refuse_bad_text)
    save_source(settings.KNOWLEDGE_FILE, "", {"kind": "file", "ref": "1", "title": "t", "text": "bad"})
    asyncio.run(knowledge_vectors.embed_waiting_chunks(settings.KNOWLEDGE_FILE))
    assert knowledge_vectors.waiting_chunks(settings.KNOWLEDGE_FILE) == []


def test_a_long_run_of_spaces_is_cleaned_fast():
    assert clean_pdf_text("ا" + " " * 300_000 + "ب").strip() == "ا ب"


def test_an_english_memory_still_reaches_the_model():
    remember_learned(settings.MEMORY_FILE, "", "Uses FastAPI and Docker")
    assert pick_memories("") == ["Uses FastAPI and Docker"]


@pytest.mark.parametrize("note", [EMPTY_NOTE, REFUSED_NOTE])
def test_engine_notes_become_arabic(note):
    assert is_engine_note(note)
    assert "model" not in explain_problem(note) and "provider" not in explain_problem(note)


def test_attached_files_are_saved_with_the_question(fake_goose):
    client = TestClient(app)
    upload = client.post("/api/chat-files", files={"file": ("plan.txt", "خطة".encode(), "text/plain")}).json()
    with client.websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a", "files": [upload["id"]]})
        chat_id = socket.receive_json()["chatId"]
        while socket.receive_json()["type"] != "done":
            pass
    assert client.get(f"/api/chats/{chat_id}/messages").json()[0]["files"][0]["name"] == "plan.txt"
