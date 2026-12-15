import argparse
import asyncio
import os
import sys
import tempfile
import time
from contextlib import closing
from pathlib import Path

from app import settings
from app.embedder import EmbedError, embed_question
from app.knowledge_search import keyword_ranks, load_chunks, merge_ranks, vector_ranks
from app.knowledge_sources import save_source
from app.knowledge_store import open_knowledge
from app.knowledge_vectors import embed_waiting_chunks
from app.rag_eval_set import EvalSetError, read_eval_files, read_questions
from app.rag_metrics import MRR_SIZE, first_hit_place, score_results, slowest_share
from app.rag_report import print_table, write_report

MODES = ("fts", "vector", "hybrid")
EVAL_ACCOUNT = "rag-check"


async def build_index(knowledge_file, files, with_vectors):
    for name, text in files:
        source = {"kind": "file", "ref": name, "title": name, "text": text}
        save_source(knowledge_file, EVAL_ACCOUNT, source)
    if with_vectors:
        while await embed_waiting_chunks(knowledge_file):
            continue


def mode_rank_lists(connection, question_text, vector, mode):
    rank_lists = []
    if mode in ("fts", "hybrid"):
        rank_lists.append(keyword_ranks(connection, EVAL_ACCOUNT, question_text))
    if mode in ("vector", "hybrid"):
        rank_lists.append(vector_ranks(connection, EVAL_ACCOUNT, vector))
    return rank_lists


async def ask_one(knowledge_file, question, mode):
    started = time.perf_counter()
    vector = None if mode == "fts" else await embed_question(question["question"])
    with closing(open_knowledge(knowledge_file)) as connection:
        ranks = merge_ranks(mode_rank_lists(connection, question["question"], vector, mode))
        titles = [chunk["title"] for chunk in load_chunks(connection, ranks[:MRR_SIZE])]
    milliseconds = (time.perf_counter() - started) * 1000
    place = first_hit_place(titles, question["expected_sources"])
    result = {"question": question["question"], "language": question["language"]}
    return {**result, "answerable": question["answerable"], "place": place}, milliseconds


async def check_mode(knowledge_file, questions, mode):
    results = []
    times = []
    for question in questions:
        result, milliseconds = await ask_one(knowledge_file, question, mode)
        results.append(result)
        times.append(milliseconds)
    scores = score_results(results)
    return {"mode": mode, "scores": scores, "p95_ms": round(slowest_share(times), 1), "results": results}


async def run_checks(set_path, files_folder, modes, knowledge_file):
    questions = read_questions(set_path)
    await build_index(knowledge_file, read_eval_files(files_folder), modes != ("fts",))
    return [await check_mode(knowledge_file, questions, mode) for mode in modes]


def read_arguments(arguments):
    parser = argparse.ArgumentParser(prog="python -m app.rag_check")
    parser.add_argument("--set", required=True, help="questions file, one JSON question per line")
    parser.add_argument("--files", help="folder with the files the questions ask about")
    parser.add_argument("--mode", choices=MODES + ("all",), default="hybrid")
    return parser.parse_args(arguments)


def run_and_show(set_path, files_folder, modes):
    with tempfile.TemporaryDirectory() as folder:
        knowledge_file = os.path.join(folder, "knowledge.db")
        reports = asyncio.run(run_checks(set_path, files_folder, modes, knowledge_file))
    for report in reports:
        print_table(report)
        print(f"saved {write_report(report)}\n")


def main(arguments):
    options = read_arguments(arguments)
    files_folder = options.files or str(Path(options.set).parent / "files")
    modes = MODES if options.mode == "all" else (options.mode,)
    try:
        run_and_show(options.set, files_folder, modes)
    except (EvalSetError, OSError) as problem:
        print(f"Could not read the set: {problem}")
        return 2
    except EmbedError as problem:
        print(f"Ollama at {settings.OLLAMA_URL} could not embed with {settings.EMBED_MODEL}: {problem}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
