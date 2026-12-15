import json
from pathlib import Path

import pytest

from app import settings
from app.rag_check import main
from app.rag_eval_set import EvalSetError, read_eval_files, read_questions
from app.rag_metrics import first_hit_place, mrr_at, recall_at, score_results
from tests.fake_embedder import DIMENSIONS, run_embed_stub

EVAL_FOLDER = Path(__file__).parent / "rag_eval"
SMALL_SET = str(EVAL_FOLDER / "questions-small.jsonl")


@pytest.fixture
def embed_stub(monkeypatch):
    monkeypatch.setattr(settings, "EMBED_DIMENSIONS", DIMENSIONS)
    with run_embed_stub() as (seen_bodies, address):
        monkeypatch.setattr(settings, "OLLAMA_URL", address)
        yield seen_bodies


def saved_reports():
    folder = Path(settings.DATA_FOLDER) / "rag-check"
    return {path.name.rsplit("-", 1)[1]: json.loads(path.read_text()) for path in folder.glob("*.json")}


def test_small_set_and_files_load():
    questions = read_questions(SMALL_SET)
    names = [name for name, text in read_eval_files(EVAL_FOLDER / "files")]
    assert len(questions) == 10
    assert names == ["garden.md", "laptop-setup.md", "trip-notes.md"]


def test_a_broken_line_names_its_number(tmp_path):
    set_file = tmp_path / "set.jsonl"
    set_file.write_text('{"question": "a", "language": "en", "expected_sources": [], "answerable": true}\n{"question": "b"}\n')
    with pytest.raises(EvalSetError, match="line 2"):
        read_questions(set_file)


def test_known_places_give_known_scores():
    assert first_hit_place(["a.md", "b.md", "c.md"], ["c.md"]) == 3
    assert first_hit_place(["a.md"], ["z.md"]) == 0
    assert recall_at([1, 3, 7, 0], 6) == 0.5
    assert mrr_at([1, 2, 0, 0], 10) == 0.375


def test_unanswerable_questions_do_not_count():
    results = [
        {"language": "ar", "answerable": True, "place": 1},
        {"language": "en", "answerable": True, "place": 0},
        {"language": "en", "answerable": False, "place": 0},
    ]
    scores = score_results(results)
    assert scores["all"] == {"questions": 2, "recall_at_6": 0.5, "mrr_at_10": 0.5}
    assert scores["ar"]["recall_at_6"] == 1.0


def test_every_mode_finds_the_small_set(embed_stub, capsys):
    assert main(["--set", SMALL_SET, "--mode", "all"]) == 0
    reports = saved_reports()
    assert sorted(reports) == ["fts.json", "hybrid.json", "vector.json"]
    assert reports["hybrid.json"]["scores"]["all"]["recall_at_6"] == 1.0
    assert reports["hybrid.json"]["dimensions"] == DIMENSIONS
    assert "recall@6" in capsys.readouterr().out


def test_fts_mode_needs_no_ollama(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    assert main(["--set", SMALL_SET, "--mode", "fts"]) == 0


def test_ollama_down_is_explained(monkeypatch, capsys):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    assert main(["--set", SMALL_SET, "--mode", "hybrid"]) == 1
    assert "could not embed" in capsys.readouterr().out
