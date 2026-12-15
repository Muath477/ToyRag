# Sources

Checked on 15 December 2026.

| Claim | Source |
|---|---|
| Qwen3-Embedding MMTEB scores, 1,024 dims, 32K context, MRL; Qwen3-Reranker-0.6B vs bge-reranker-v2-m3 | [Qwen3 Embedding paper](https://arxiv.org/html/2506.05176v3) |
| Query instruction format, no instruction on documents, English instructions advised, 1-5% gain | [Qwen3-Embedding-0.6B model card](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B) |
| 100+ languages | [Qwen3 Embedding blog](https://qwenlm.github.io/blog/qwen3-embedding) |
| EmbeddingGemma 308M, 768 dims with MRL, MMTEB scores vs Qwen3-0.6B and bge-m3 | [EmbeddingGemma paper](https://arxiv.org/pdf/2509.20354) |
| sqlite-vec 0.1.9 is the latest stable; 0.1.10 alphas add DiskANN, IVF and rescore | [sqlite-vec releases](https://github.com/asg017/sqlite-vec/releases) |
| sqlite-vec 0.1.6 added metadata columns, partition keys and auxiliary columns | [sqlite-vec v0.1.6 release notes](https://newreleases.io/project/github/asg017/sqlite-vec/release/v0.1.6) |
| SQLite added `ext/vec1` to its source tree on 30 September 2026, no release yet | [Article on vec1](https://book.st-hakky.com/news/sqlite-vec1-vector-search-extension) |
| Hybrid FTS5 + sqlite-vec search merged with Reciprocal Rank Fusion | [Alex Garcia, hybrid search with sqlite-vec](https://alexgarcia.xyz/blog/2024/sqlite-vec-hybrid-search/index.html), summarized by [Simon Willison](https://feeds.simonwillison.net/2024/Oct/4/hybrid-full-text-search-and-vector-search-with-sqlite) |
| FTS5 tokenizers and `remove_diacritics` | [SQLite FTS5 docs](https://sqlite.org/fts5.html) |
| Ollama `/api/embed` fields (`input` list, `truncate`, `dimensions`, `keep_alive`) and `prompt_eval_count` in the reply | [Ollama embed API](https://docs.ollama.com/api/embed) |
| Ollama has no rerank endpoint; llama.cpp `llama-server --reranking` does | [Ollama issue 4510](https://github.com/ollama/ollama/issues/4510) |
| Vite 8 released 12 March 2026 with Rolldown; Node 20.19+ or 22.12+ | [Vite 8 announcement](https://vite.dev/blog/announcing-vite8) |
| React Router 8 released 17 June 2026; Node 22.22+, React 19.2.7+, Vite 7+ | [React Router v8 announcement](https://remix.run/blog/react-router-v8) |

Facts about Toyrag itself come from the code on `main` at `43f9287`.
