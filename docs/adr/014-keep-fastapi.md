# 014 Keep FastAPI as the backend

Status: proposed

## Context

With the interface moving to React, the question is whether the backend should change too. Everything that makes Toyrag work is Python: the ACP clients for goose and Hermes, the WhatsApp bridge, Ollama and provider calls, 310 tests and the code rules test. The owner knows Python and FastAPI.

## Options

1. Keep FastAPI and add response models so the API has a full OpenAPI schema.
2. Move to Litestar.
3. Move to Django with Django Ninja.
4. Rewrite in Node (Hono or NestJS).

## Decision

Option 1. Weighted scores (fit, cost to move, owner knows it, streaming) are 45 for FastAPI, 33 Litestar, 22 Django, 21 Node, out of 45. React needs a clear contract, not a new framework.

## Consequences

- No rewrite; the work goes into RAG and the interface.
- Every route gets Pydantic response models, and the WebSocket messages move into one models file, so the React types are generated.
- One process runs chat, indexing and WhatsApp. If indexing slows chat, the worker moves to its own process first.
