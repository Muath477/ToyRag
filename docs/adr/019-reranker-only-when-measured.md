# 019 Add a reranker only when the numbers ask for it

Status: accepted

## Context

A reranker such as Qwen3-Reranker-0.6B scores 66.36 on MMTEB-R against 58.36 for bge-reranker-v2-m3, but Ollama has no rerank endpoint, so it would need a separate `llama-server --reranking` container, and it adds time to every message on a CPU.

## Decision

No reranker in the first version. Add one only if the golden set shows Recall@20 ≥ 0.92 with Recall@6 < 0.85 (right chunk found, ranked too low), and keep it only if it adds ≥ 5 points nDCG@6 while the retrieval step stays ≤ 600 ms at p95.

## Consequences

- One fewer container and model at the start.
- `rag_check` keeps a `hybrid-rerank` mode so the decision is made on numbers.
