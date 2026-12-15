# 7. Migration path and plan

## Rule for every step

The app works after every merged task: tests green, Docker image builds, and the owner can chat on the laptop. No long-lived branch; each task is one small commit or PR on `main`.

## How the interface moves (strangler)

```mermaid
flowchart LR
    S1["Step 1\nReact app at /app\nold pages untouched"] --> S2["Step 2\nOne page at a time:\nnew page ships, old route\nredirects, old files deleted"]
    S2 --> S3["Step 3\nChat page last\n(biggest, most used)"]
    S3 --> S4["Step 4\nReact moves to /\nweb/ is gone"]
```

- Both interfaces share the same backend, cookie and WebSocket, so a user can move between them at any time.
- A page is "moved" only when the new one is live and the old files are deleted in the same change. This stops the project from keeping two interfaces forever.
- Docker gets a Node stage that runs `npm ci && npm run build` and copies `dist/` into the Python image. `start-windows.ps1` builds the frontend when Node 22.22+ is present and otherwise tells the user to install it.

## Order

RAG comes first on the backend, because it is the most important part and does not need the new interface. The knowledge screens are then built once, in React, instead of twice.

| Phase | Goal | Ends when |
|---|---|---|
| P0 | Chats belong to accounts | Two-user test passes on every chat route and on recall |
| P1 | RAG core over chats and memories | Hybrid search with citations works in the current chat page |
| P2 | Measurement | Golden set written, `rag_check` shows hybrid vs old FTS |
| P3 | React foundation | `/app` serves a React shell with sign-in, sidebar, theme |
| P4 | Files and the knowledge page | Upload a PDF in React, ask about it in chat |
| P5 | Move the other pages | Settings, MCP, agents, workflows, plugins are React only |
| P6 | Chat page and cutover | React at `/`, `web/` deleted |
| P7 | Only if P2 numbers ask for it | Reranker, MCP search tool, query rewrite |

## Tasks

Each task is half a day or less, has a test written first, and touches its own files.

### P0 Accounts on chats

| ID | Task | Test first | Files |
|---|---|---|---|
| A1 | Add `account` to `chats`, set it on create; old chats go to the first user in `users.db` | Creating a chat stores the account; migration fills old rows | `chat_history.py`, `chat_connection.py` |
| A2 | Owner checks on list, read and delete; 404 when not yours | User B gets 404 on A's chat and an empty list | `page_routes.py` |
| A3 | Recall searches only the user's chats | B's recall never returns A's words | `chat_recall.py`, `account_context.py` |
| A4 | Team runs and workflows load only the user's history | Same two-user check through `team_run` | `team_run.py`, `workflow_run.py` |

### P1 RAG core

| ID | Task | Test first | Files |
|---|---|---|---|
| R1 | Spike: load sqlite-vec in the Docker image and on Windows; KNN on 50,000 fake vectors | Load works; KNN p95 printed | `requirements.txt`, `tests/test_vector_load.py` |
| R2 | `knowledge.db` schema, triggers, `index_meta` | Insert and delete keep chunks, words and vectors in step | `knowledge_store.py` |
| R3 | Embedder over Ollama `/api/embed` with batching, query instruction, speed log | Stub Ollama returns vectors; query gets the instruction line, documents do not | `embedder.py`, `tests/ollama_stub.py` |
| R4 | Arabic normalizer | Table of before and after pairs | `arabic_text.py` |
| R5 | Chunk cutter with headings, overlap and limits | Sizes stay within limits; Arabic and English sentence splits | `chunk_cutter.py` |
| R6 | Index worker and queue, restart recovery | A queued source becomes ready; `indexing` at start goes back to `queued` | `index_worker.py`, `main.py` |
| R7 | Index each saved chat exchange and each memory | After an exchange, its chunk is searchable | `chat_connection.py`, `account_memory.py` |
| R8 | Hybrid search with RRF, scope and minimum rule | Fixed vectors and words give the expected order | `knowledge_search.py` |
| R9 | Token budget and source prompt block | Budget never exceeded; "data, not instructions" line present | `source_budget.py`, `source_prompt.py` |
| R10 | Use the new search in `build_chat_prompt`; send `sources` over the socket | Socket test sees `sources` before `text` | `account_context.py`, `chat_connection.py` |
| R11 | Citation check and `citations` message; store source ids on the message | Invented `[9]` is dropped; old chat returns its sources | `citation_check.py`, `chat_history.py` |
| R12 | Only the 5 newest memories go in the prompt; the rest by search | Prompt has 5 memories, search finds the sixth | `account_context.py` |
| R13 | Log real tokens per chunk and tune sizes | Logged in `rag_check` output | `embedder.py`, `chunk_cutter.py` |
| R14 | Show chips in the current chat page as plain numbered links | Page test sees the chips | `web/source-chips.js` (deleted again in P6) |

### P2 Measurement

| ID | Task | Test first | Files |
|---|---|---|---|
| E1 | Golden set format, loader and the small fixed set for pytest | Loader reads the file; fixed set passes | `tests/rag_eval/`, `rag_check.py` |
| E2 | `rag_check` with modes and the metrics table | Known ranks give known Recall and MRR | `rag_check.py` |
| E3 | Owner writes the 60 questions; first run on the laptop; record numbers in `docs/architecture/results.md` | Numbers checked in | `tests/rag_eval/questions.jsonl` |

### P3 React foundation

| ID | Task | Test first | Files |
|---|---|---|---|
| F1 | Vite 8 + React + TS app in `frontend/`, dev proxy to `:8000` | `npm run build` and one Vitest test pass | `frontend/*` |
| F2 | FastAPI serves `frontend/dist` at `/app` with SPA fallback; Docker Node stage | `/app/anything` returns `index.html` | `page_routes.py`, `Dockerfile` |
| F3 | Pydantic response models on chat, auth and model routes; generate `schema.ts` | Schema check passes | `app/*_routes.py`, `frontend/src/api/` |
| F4 | Tokens, fonts, theme script, `SessionContext` | Theme survives reload | `frontend/src/styles`, `main.tsx` |
| F5 | Shell: sidebar, chat list, user menu | Component tests | `frontend/src/components/` |
| F6 | Code rules for `frontend/` | Rules test covers `.tsx` | `tests/test_code_rules.py` |

### P4 Files and knowledge page

| ID | Task | Test first | Files |
|---|---|---|---|
| K1 | Collections and sources routes | Two-user test on every route | `knowledge_routes.py` |
| K2 | Upload with size limit, hash and `202` | Same file twice returns the first source | `knowledge_routes.py` |
| K3 | Readers for PDF, Word, Markdown, text, code | Sample files give the expected blocks; broken Arabic order is flagged | `file_readers.py` |
| K4 | Knowledge page: collections, sources, status, upload | Component tests with mocked API | `pages/KnowledgePage.tsx` |
| K5 | Search box on the knowledge page | Shows results from `/api/knowledge/search` | `components/KnowledgeSearch.tsx` |
| K6 | Settings for "send sources to API models", chats and memories | Off by default; API chat gets no sources when off | `knowledge_routes.py`, `chat_connection.py` |

### P5 Other pages

One task each, in this order because each is smaller than the next: P5.1 login, P5.2 settings, P5.3 MCP, P5.4 agents, P5.5 workflows, P5.6 plugins. Each: React page ships, old route redirects to `/app/...`, old HTML, JS and CSS deleted, Playwright smoke test of the page.

### P6 Chat page and cutover

| ID | Task | Test first |
|---|---|---|
| C1 | `useChatSocket` reducer for every server message | Reducer tests for each message type |
| C2 | Message list, reply bubble, markdown, tool rows | Component tests; RTL and `dir="auto"` checked |
| C3 | Composer with model, `/`, `@`, `#` menus and the knowledge toggle | Keyboard tests from `composer-keys.js` ported |
| C4 | Permission card, action cards, WhatsApp cards, source chips and drawer | Component tests |
| C5 | React to `/`, delete `web/`, update ADR 002 and README | All pages load; Playwright end-to-end: sign in, chat, upload, ask, see a citation |

### P7 Only if the numbers ask

| ID | Task | Trigger |
|---|---|---|
| X1 | Reranker service and a `hybrid-rerank` mode | Recall@20 high, Recall@6 low (ADR 019) |
| X2 | MCP tool `search_knowledge` | Most chats use API models |
| X3 | Light Arabic stemmer for FTS | Arabic scores > 10 points under English |

## Agents and plugins for the build

- Each task goes through his `project:test-first` flow and the code gate.
- New screens go through the ui-ux plugin's design and review before they ship.
- Before P1 and before P6, run `software-architecture:premortem-room` again with the real numbers.
