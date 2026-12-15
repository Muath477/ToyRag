from app import settings
from app.chat_history import create_chat, load_messages
from app.failed_turn import keep_failed_turn


def test_a_failed_reply_keeps_the_question_and_the_reason(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "HISTORY_FILE", str(tmp_path / "history.db"))
    chat_id = create_chat(settings.HISTORY_FILE, "muath", "تجربة")["id"]
    request = {"chat_id": chat_id, "shown_text": "كيف أشغّل Hermes؟"}
    keep_failed_turn("muath", request, "", ValueError("llama-server process has terminated: signal: killed"))
    saved = load_messages(settings.HISTORY_FILE, chat_id, "muath")
    assert [message["role"] for message in saved] == ["user", "assistant"]
    assert saved[0]["text"] == "كيف أشغّل Hermes؟"
    assert "ذاكرة جهازك" in saved[1]["text"]


def test_a_half_written_reply_is_kept_before_the_reason(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "HISTORY_FILE", str(tmp_path / "history.db"))
    chat_id = create_chat(settings.HISTORY_FILE, "muath", "تجربة")["id"]
    request = {"chat_id": chat_id, "shown_text": "اشرح لي"}
    kept = keep_failed_turn("muath", request, "بدأت أشرح", OSError("connection refused"))
    assert kept.startswith("بدأت أشرح")
    assert "Ollama" in kept
