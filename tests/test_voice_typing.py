import pytest

from app import settings
from app.voice_polish import build_tidy_prompt, keep_longest
from app.voice_typing import VoiceError, pick_transcriber, transcribe_url, voice_to_text


def test_transcribe_urls_come_from_the_provider_list():
    assert transcribe_url("groq").endswith("/audio/transcriptions")
    assert transcribe_url("openai") == "https://api.openai.com/v1/audio/transcriptions"


def test_groq_is_picked_before_openai(tmp_path):
    keys_file = tmp_path / "api-keys.json"
    keys_file.write_text('{"openai": {"key": "a"}, "groq": {"key": "b"}}', encoding="utf-8")
    provider, model, key = pick_transcriber(str(keys_file))
    assert (provider, key) == ("groq", "b") and "whisper" in model


def test_no_key_says_what_to_add(tmp_path):
    keys_file = tmp_path / "api-keys.json"
    keys_file.write_text("{}", encoding="utf-8")
    with pytest.raises(VoiceError, match="Groq"):
        pick_transcriber(str(keys_file))


@pytest.mark.anyio
async def test_an_empty_clip_is_refused(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "API_KEYS_FILE", str(tmp_path / "api-keys.json"))
    with pytest.raises(VoiceError, match="فاضي"):
        await voice_to_text("voice.webm", b"")


def test_the_note_goes_into_the_tidy_prompt():
    assert "آآ يعني وش اسمك" in build_tidy_prompt("آآ يعني وش اسمك")


def test_a_gutted_reply_falls_back_to_the_raw_words():
    raw = "آآ يعني أنا أبني منصة محلية على جهازي"
    assert keep_longest(raw, "حسناً") == raw
    assert keep_longest(raw, "أنا أبني منصة محلية على جهازي.") == "أنا أبني منصة محلية على جهازي."
