from app.settings import clean_ollama_url, read_setting


def test_missing_setting_uses_default(monkeypatch):
    monkeypatch.delenv("TOYRAG_TEST_SETTING", raising=False)
    assert read_setting("TOYRAG_TEST_SETTING", "fallback") == "fallback"


def test_empty_setting_uses_default(monkeypatch):
    monkeypatch.setenv("TOYRAG_TEST_SETTING", "")
    assert read_setting("TOYRAG_TEST_SETTING", "fallback") == "fallback"


def test_spaces_only_setting_uses_default(monkeypatch):
    monkeypatch.setenv("TOYRAG_TEST_SETTING", "   ")
    assert read_setting("TOYRAG_TEST_SETTING", "fallback") == "fallback"


def test_setting_value_is_trimmed(monkeypatch):
    monkeypatch.setenv("TOYRAG_TEST_SETTING", "  goose  ")
    assert read_setting("TOYRAG_TEST_SETTING", "fallback") == "goose"


def test_ollama_url_without_scheme_gets_http():
    assert clean_ollama_url("localhost:11434") == "http://localhost:11434"


def test_ollama_url_loses_trailing_slash():
    assert clean_ollama_url("http://localhost:11434/") == "http://localhost:11434"
