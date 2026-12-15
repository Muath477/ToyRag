from app.model_size import billions_of, is_heavy


def tag(parameter_size):
    return {"details": {"parameter_size": parameter_size}} if parameter_size else {}


def test_the_real_size_beats_the_name():
    assert billions_of(tag("4.0B"), "qwen3:latest") == 4.0
    assert billions_of(tag("8.0B"), "qwen3:latest") == 8.0


def test_a_latest_tag_with_no_size_counts_as_heavy():
    assert is_heavy(tag(""), "qwen3:latest") is True


def test_a_size_in_the_name_still_works():
    assert billions_of(tag(""), "qwen2.5:3b") == 3.0
    assert is_heavy(tag(""), "qwen2.5:3b") is False


def test_a_big_model_is_heavy():
    assert is_heavy(tag("70.0B"), "llama3:latest") is True
