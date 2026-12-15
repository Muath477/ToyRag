# 2. Requirements and quality goals

## Use cases

1. A user can upload files (PDF, Word, Markdown, text, code) into a collection and ask questions about them in any chat.
2. A user can ask about something said in an older chat and get it back, even with different words or in the other language.
3. A user can see which sources an answer used, open each one, and see the exact passage.
4. A user can see what was indexed, re-index it, or delete it, and a deleted item never comes back in answers.
5. A user can turn retrieval on or off per chat and choose whether their sources may be sent to an API model.
6. A user keeps every current feature (models, engines, `/` skills, `@` agents, `#` workflows, MCP, WhatsApp, sign-in) while the interface moves to React.

## Constraints

| Constraint | Value |
|---|---|
| Team | One developer, weak-to-good level; code must stay short and beginner-readable |
| Target machine | i7-11370H (4 cores, 8 threads), 16 GB RAM, MX450 2 GB VRAM, Windows 11 Home, Docker Desktop |
| Local chat model | up to about 4B parameters, 16K context with goose, 64K copy with Hermes |
| Hosting | Local only, one container plus Ollama and the browser MCP, `127.0.0.1` |
| Data | Stays on the machine unless the user picks an API model |
| Existing stack | Python 3.14, FastAPI, SQLite, Docker Compose, 310 tests, code rules test |
| License | MIT, so new dependencies must allow MIT use (avoid AGPL such as PyMuPDF) |

## Quality scenarios

| ID | Quality | Stimulus | Response measure |
|---|---|---|---|
| QS1 | Retrieval quality | A question from the golden set (60 questions, Arabic, English, mixed) | The right chunk is in the top 6 for at least 85% of questions (Recall@6 ≥ 0.85) and beats today's FTS-only recall by at least 15 points |
| QS2 | Latency | The user sends a message with retrieval on, 50,000 chunks indexed, on the laptop | The retrieval step (embed query + hybrid search) takes ≤ 300 ms at p95; time to first token grows by ≤ 0.5 s |
| QS3 | Isolation | User B searches while user A has indexed files and chats | Zero of A's chunks are returned to B, checked by a test that runs on every commit |
| QS4 | Ingestion | The user uploads a 50-page PDF | It is searchable within 3 minutes, and a chat started meanwhile still streams normally |
| QS5 | Privacy | A chat on a local model with retrieval on | No source text leaves the machine; with an API model, sources are sent only if the user turned that on |
| QS6 | Modifiability | Move one page to React | Done in ≤ 1 day without changing the backend, and the old page keeps working until the new one replaces it |

QS1, QS3 and QS2 rank highest: quality is the reason for the work, isolation is a must-have, and latency decides whether the user keeps retrieval on.

## Size estimate

The load is one person, so requests per second do not matter. Storage and search time do.

| Item | Assumption | Result |
|---|---|---|
| Files | 500 files × 40 chunks | 20,000 chunks |
| Chats | 3,000 exchanges, 1 chunk each | 3,000 chunks |
| Memories and library | 200 memories + 300 skill and agent sections | 500 chunks |
| Total | with room to grow 2× | about 50,000 chunks |
| Vector size | 1,024 dimensions × 4 bytes (float32) | 4 KB per chunk, about 200 MB at 50,000 chunks |
| Text and FTS | about 1.2 KB text + FTS index per chunk | about 100 MB |
| Brute-force KNN | 50,000 × 1,024 multiply-adds ≈ 51 M operations | tens of milliseconds on one core, no ANN index needed |

If the index passes 200,000 chunks or the KNN step passes 150 ms at p95, revisit the vector store (see ADR 015).
