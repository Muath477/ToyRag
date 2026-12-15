from app.error_text import explain_problem
from app.model_choices import models_from_ollama_tags
from app.ollama_kinds import is_embedding_name

TAGS = {
    "models": [
        {"name": "qwen3.5:4b"},
        {"name": "qwen3-embedding:0.6b"},
        {"name": "qwen3-embedding:0.6b-hermes"},
        {"name": "nomic-embed-text:latest"},
        {"name": "bge-m3:latest"},
        {"name": "llama3.2:3b"},
    ]
}


def test_embedding_models_are_named_by_family_or_word():
    assert is_embedding_name("qwen3-embedding:0.6b")
    assert is_embedding_name("nomic-embed-text")
    assert is_embedding_name("bge-m3")
    assert is_embedding_name("all-minilm")
    assert not is_embedding_name("qwen3.5:4b")
    assert not is_embedding_name("")


def test_the_chat_list_leaves_out_embedding_models():
    names = [model["model"] for model in models_from_ollama_tags(TAGS)]
    assert names == ["qwen3.5:4b", "llama3.2:3b"]


def test_an_embedding_model_asked_to_chat_is_explained():
    said = explain_problem('HTTP 400: "qwen3-embedding:0.6b" does not support chat')
    assert "موديل تضمين" in said


def test_a_killed_model_is_explained_as_memory():
    said = explain_problem("HTTP 500: llama-server process has terminated: signal: killed")
    assert "ذاكرة جهازك" in said
