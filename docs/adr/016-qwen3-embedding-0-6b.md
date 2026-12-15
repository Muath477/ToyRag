# 016 Qwen3-Embedding-0.6B through Ollama

Status: proposed

## Context

The embedding model must handle Arabic and English, run on a laptop CPU beside a 4B chat model in 16 GB of RAM, and be served by something Toyrag already runs.

## Options

| Model | MMTEB mean | MMTEB retrieval | Size |
|---|---|---|---|
| Qwen3-Embedding-0.6B | 64.33 | 64.64 | 0.6B |
| EmbeddingGemma | 61.15 | 62.49 | 0.3B |
| bge-m3 | 59.56 | 54.60 | 0.57B |

## Decision

`qwen3-embedding:0.6b` in Ollama, 1,024 dimensions, with an English instruction line on queries and none on documents, as its model card advises.

## Consequences

- No new runtime; one more Ollama model of about 0.6B.
- `index_meta` stores the model, dimensions and normalizer version; a change marks the index stale and re-embeds.
- If the laptop embeds fewer than 5 chunks per second, switch to EmbeddingGemma and run the golden set again.
