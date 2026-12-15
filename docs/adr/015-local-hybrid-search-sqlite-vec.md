# 015 Local hybrid search with sqlite-vec and FTS5

Status: proposed

## Context

Today's recall is FTS5 keyword search over whole chat messages, with no Arabic normalization, no meaning search, no files and no account filter. Toyrag already stores everything in SQLite files. The index is expected to stay under about 50,000 chunks for one user.

## Options

1. sqlite-vec 0.1.9 in a new `knowledge.db`, with FTS5 beside it, merged by Reciprocal Rank Fusion.
2. LanceDB, which has vector and full-text search in one library.
3. Qdrant or Chroma.
4. Postgres with pgvector.

## Decision

Option 1. One more SQLite file, readable SQL, a partition key per account and metadata filters inside the KNN query. Brute-force KNN is fast enough at this size. The 0.1.10 alphas (DiskANN, IVF) are not used.

## Consequences

- Same backup and Docker volume as today.
- Python's `sqlite3` must allow loading extensions. The official Python Docker image does; task R1 checks Windows too.
- If the index passes 200,000 chunks or KNN passes 150 ms at p95, move to an ANN index or to LanceDB (the fallback). SQLite's own `vec1`, added to its source tree on 30 September 2026, is watched as a later option.
