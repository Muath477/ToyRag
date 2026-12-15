import json
from pathlib import Path

QUESTION_KEYS = ("question", "language", "expected_sources", "answerable")
FILE_TYPES = (".md", ".txt")


class EvalSetError(Exception):
    pass


def read_question(line, number):
    try:
        question = json.loads(line)
    except ValueError:
        raise EvalSetError(f"line {number} is not JSON")
    missing = [key for key in QUESTION_KEYS if key not in question]
    if missing:
        raise EvalSetError(f"line {number} is missing {', '.join(missing)}")
    return question


def read_questions(set_path):
    lines = Path(set_path).read_text(encoding="utf-8").splitlines()
    return [read_question(line, number) for number, line in enumerate(lines, 1) if line.strip()]


def read_eval_files(files_folder):
    paths = sorted(Path(files_folder).iterdir())
    return [(path.name, path.read_text(encoding="utf-8")) for path in paths if path.suffix in FILE_TYPES]
