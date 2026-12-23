from app import settings
from app.chat_history import create_chat, load_messages
from app.chat_knowledge import save_question
from app.failed_turn import keep_failed_turn


def test_a_failed_reply_keeps_the_question_and_the_reason(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "HISTORY_FILE", str(tmp_path / "history.db"))
    chat_id = create_chat(settings.HISTORY_FILE, "muath", "تجربة")["id"]
    request = {"chat_id": chat_id, "shown_text": "كيف أشغّل Hermes؟"}
    question_id = save_question(chat_id, "muath", request["shown_text"])
    keep_failed_turn("muath", request, question_id, "", ValueError("llama-server process has terminated: signal: killed"))
    saved = load_messages(settings.HISTORY_FILE, chat_id, "muath")
    assert [message["role"] for message in saved] == ["user", "assistant"]
    assert saved[0]["text"] == "كيف أشغّل Hermes؟"
    assert "ذاكرة جهازك" in saved[1]["text"]


def test_a_half_written_reply_is_kept_before_the_reason(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "HISTORY_FILE", str(tmp_path / "history.db"))
    chat_id = create_chat(settings.HISTORY_FILE, "muath", "تجربة")["id"]
    request = {"chat_id": chat_id, "shown_text": "اشرح لي"}
    question_id = save_question(chat_id, "muath", request["shown_text"])
    keep_failed_turn("muath", request, question_id, "بدأت أشرح", OSError("connection refused"))
    kept = load_messages(settings.HISTORY_FILE, chat_id, "muath")[1]["text"]
    assert kept.startswith("بدأت أشرح")
    assert "Ollama" in kept


def test_the_question_is_there_before_the_reply_arrives(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "HISTORY_FILE", str(tmp_path / "history.db"))
    chat_id = create_chat(settings.HISTORY_FILE, "muath", "السلام عليكم")["id"]
    save_question(chat_id, "muath", "السلام عليكم")
    saved = load_messages(settings.HISTORY_FILE, chat_id, "muath")
    assert [message["text"] for message in saved] == ["السلام عليكم"]
