from app.error_text import CONTEXT_FULL_TEXT, explain_problem, is_context_full


def test_context_overflow_is_found_in_goose_reply():
    reply = "Context length exceeded: the prompt is longer than the context length"
    assert is_context_full(reply)
    assert not is_context_full("أهلا، كيف أقدر أساعدك؟")


def test_known_problems_become_arabic():
    assert explain_problem("The conversation is too long for the model's context window") == CONTEXT_FULL_TEXT
    assert "Ollama" in explain_problem("Connection refused (os error 111)")


def test_unknown_problem_stays_as_it_is():
    assert explain_problem("something new") == "something new"
