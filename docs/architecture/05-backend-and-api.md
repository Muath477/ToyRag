# 5. Backend and API

## Decision: keep FastAPI

| Option | Fit (×3) | Cost to move (×3) | Owner knows it (×2) | Streaming and WebSocket (×1) | Total |
|---|---|---|---|---|---|
| **FastAPI (keep)** | 5 | 5 | 5 | 5 | **45** |
| Litestar | 5 | 3 | 2 | 5 | 33 |
| Django + Django Ninja | 3 | 2 | 2 | 3 | 22 |
| Node (Hono or NestJS), full rewrite | 3 | 1 | 2 | 5 | 21 |

Scores are 1 to 5, weights in brackets, 45 is the most.

- Everything that makes Toyrag work is Python: the ACP clients for goose and Hermes, the WhatsApp MCP bridge, the Ollama and provider calls, 310 tests and the code rules test.
- React does not need a different backend. It needs a clear contract, and FastAPI already publishes one at `/openapi.json`.
- The cost accepted: one Python process does chat, indexing and WhatsApp. That is fine for one user; the indexing worker is the first thing to move out if the process gets busy (see revisit list in the README).

## What changes in the backend

| Change | Why |
|---|---|
| New modules: `knowledge_store.py`, `knowledge_search.py`, `knowledge_routes.py`, `chunk_cutter.py`, `arabic_text.py`, `embedder.py`, `file_readers.py`, `index_worker.py`, `source_budget.py`, `source_prompt.py`, `citation_check.py`, `rag_check.py` | The RAG system, one job per file |
| `chats.account` column, owner checks | Fixes W1 before RAG |
| Pydantic response models on every route | So `/openapi.json` describes real shapes and the React types are generated, not hand-written |
| Serve `frontend/dist` with an SPA fallback | React routes like `/plugins/code` load `index.html` |
| New dependencies | `sqlite-vec` (MIT/Apache-2.0), `docx2txt` (MIT), and the `pdftotext` command from poppler-utils |

The Python image runs CPython 3.14 from the official Docker image, which is built with loadable SQLite extensions. Task R1 checks that `sqlite_vec.load()` works there and on the Windows no-Docker path before anything else is built on it.

## REST contract

Errors keep FastAPI's shape, `{"detail": "Arabic message"}`, with 400 for bad input, 401 when signed out, 404 for missing or not-yours (never 403, so ids do not leak), 413 for a file too big, 409 for a duplicate name.

Lists take `?limit=50&cursor=<id>` and return `{"items": [...], "next": <id or null>}`.

### Chats (changed: now owner-scoped)

| Method and path | Body or query | Returns |
|---|---|---|
| `GET /api/chats` | `limit`, `cursor` | `{items: [{id, title, updatedAt}], next}` |
| `GET /api/chats/{id}/messages` | | `[{role, text, sources: [SourceRef]}]` |
| `DELETE /api/chats/{id}` | | `{deleted: id}` (also removes its chunks) |
| `PUT /api/chats/{id}/knowledge` | `{useKnowledge: bool, collectionIds: [int]}` | the same object |

### Knowledge (new)

| Method and path | Body or query | Returns |
|---|---|---|
| `GET /api/collections` | | `[{id, name, sourceCount}]` |
| `POST /api/collections` | `{name}` | `{id, name}` |
| `DELETE /api/collections/{id}` | | `{deleted: id}` |
| `POST /api/collections/{id}/files` | multipart `file` | `202 {sourceId, status}`, or `200` with the existing source if the hash matches |
| `GET /api/sources` | `kind`, `collectionId`, `limit`, `cursor` | `{items: [Source], next}` |
| `GET /api/sources/{id}` | | `Source` with `chunkCount`, `problem` |
| `GET /api/sources/{id}/chunks/{chunkId}` | | `{text, heading, page}` for opening a citation |
| `POST /api/sources/{id}/reindex` | | `202 {status: "queued"}` |
| `DELETE /api/sources/{id}` | | `{deleted: id}` |
| `GET /api/knowledge/search` | `q`, `collectionId`, `k` | `[{chunkId, sourceId, title, heading, text, score}]`, for the knowledge page and debugging |
| `GET /api/knowledge/status` | | `{model, dims, chunks, queued, stale, sendToApi}` |
| `PUT /api/knowledge/settings` | `{sendToApi: bool, includeChats: bool, includeMemories: bool}` | the same object |

`Source` is `{id, kind, title, collectionId, status, createdAt, indexedAt}`.

### WebSocket `/ws/chat`

The current messages stay as they are. Two server messages and one client field are added.

| Direction | Message |
|---|---|
| client → server | `message` gains optional `useKnowledge` and `collectionIds` (otherwise the chat's saved setting is used) |
| server → client | `{"type": "sources", "items": [{"n", "sourceId", "chunkId", "kind", "title", "heading", "page"}]}` before the first `text` |
| server → client | `{"type": "citations", "used": [1, 3]}` after the last `text`, before `done` |

The message types move into one Pydantic file, `chat_messages.py`, so the React app gets their types from the same OpenAPI schema (as extra models) instead of guessing.

## Generated types for React

```bash
npx openapi-typescript http://localhost:8000/openapi.json -o frontend/src/api/schema.ts
```

A test fails if `schema.ts` is older than the routes, so the contract cannot drift silently.
