from app.engine_notes import is_engine_note
from app.error_text import CONTEXT_FULL_TEXT, UNKNOWN_PROBLEM_TEXT, explain_problem

RETRY = "\n\nPlease retry if you think this is a transient or recoverable error."


def test_known_problems_become_arabic():
    assert explain_problem("The conversation is too long for the model's context window") == CONTEXT_FULL_TEXT
    assert "Ollama" in explain_problem("Network error: Could not connect to 127.0.0.1:9")
    assert "مفتاح" in explain_problem("Authentication required")
    assert "رصيدك" in explain_problem("Rate limit exceeded: You exceeded your current quota.")
    assert "وصلت الحد" in explain_problem("Rate limit exceeded: Rate limit reached for requests.")
    assert "ذاكرة جهازك" in explain_problem("model requires more system memory (9.8 GiB) than is available")
    assert "الأدوات" in explain_problem("gemma:2b does not support tools")
    assert "نزّله" in explain_problem('Resource not found (404): model "a" not found, try pulling it first')


def test_unknown_problem_is_arabic_and_the_raw_text_goes_to_the_log(caplog):
    assert explain_problem("something new") == UNKNOWN_PROBLEM_TEXT
    assert "something new" in caplog.text


def test_arabic_problem_stays_as_it_is():
    assert explain_problem("الورك فلو غير موجود: rate limit") == "الورك فلو غير موجود: rate limit"


def test_engine_notes_are_told_apart_from_answers():
    assert is_engine_note("Ran into this error: Server error: 500" + RETRY)
    assert is_engine_note("API call failed after 3 retries: HTTP 500")
    assert not is_engine_note("Ran into this error: it means the server refused you.")
    assert not is_engine_note("رمز 401 و rate limit و context window")
