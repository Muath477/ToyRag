# 4. Measuring the RAG system

Nothing in the RAG design counts as done until these numbers say so.

## Golden set

- File: `workspace/rag-eval/questions.jsonl`, one question per line. `workspace/` is not in git, so the owner's own files and questions stay on his machine.
- 60 questions: 30 Arabic, 20 English, 10 that mix both (Arabic question about an English file, or the reverse).
- Written by the owner over his own files and chats, so they match real use. A few are follow-ups ("وش قصده بالخطوة الثانية؟") and 10 have no answer in the index.
- Each line: `{"question", "language", "expected_sources": [file names], "expected_fact", "answerable"}`. `language` is `ar`, `en` or `mixed`.
- The files the set uses live in `workspace/rag-eval/files/` (`.md` or `.txt`), so the check runs the same each time.

## Metrics and targets

| Metric | What it tells | Target |
|---|---|---|
| Recall@6 | The right chunk is among the 6 that go in the prompt | ≥ 0.85, and ≥ today's FTS + 15 points |
| MRR@10 | How high the first right chunk ranks | ≥ 0.60 |
| nDCG@6 | Ranking quality when several chunks are right | Logged, used for the reranker decision |
| Citation precision | Cited `[n]` sources that really contain the fact | ≥ 0.90 |
| No-answer honesty | On the 10 unanswerable questions, the reply says the sources do not answer | ≥ 8 of 10 |
| Retrieval latency | Embed query + both searches + merge, p95, laptop, 50,000 chunks | ≤ 300 ms |
| Ingestion speed | Chunks embedded per second on the laptop | ≥ 5, else switch model (ADR 016) |
| Isolation | Chunks from another account in any result | 0 |

Citation precision and no-answer honesty need a reply, so they run on the chosen local chat model and are graded by hand once per release (60 short answers, about 20 minutes). The retrieval metrics need no model reply and run in seconds.

## How it runs

```bash
docker compose exec toyrag python -m app.rag_check --set /workspace/rag-eval/questions.jsonl --mode all
```

- `--mode` is `fts`, `vector`, `hybrid` or `all`. `fts` is words only, the baseline the old search was. `hybrid-rerank` is added only with the reranker (ADR 019). The old `chat_recall.py` search read chats only, not files, so it is not a mode.
- The output is one table per mode and a JSON file in `rag-check/` in the data folder with the date, model, dims and normalizer version.
- The check builds a fresh index in a temporary folder, so it never touches your real chats.
- A small fixed version (`tests/rag_eval/questions-small.jsonl`, 10 questions, 3 files, a fake embedder) runs in `pytest` on every commit, so a change that breaks retrieval fails the build without needing Ollama.

## Decisions the numbers make

| If | Then |
|---|---|
| `hybrid` beats `fts` by < 15 points Recall@6 | Stop and look at chunking and normalization before adding anything |
| Recall@20 is high but Recall@6 is low | Try the reranker (ADR 019) |
| Embedding < 5 chunks/s | Switch to EmbeddingGemma and run the set again |
| Latency > 300 ms at p95 | Cut to 512 dims, then check the FTS query; ANN only past 200,000 chunks |
| Arabic questions score > 10 points under English | Add the light stemmer and check the normalizer |
