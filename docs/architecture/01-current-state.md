# 1. What exists today

Read from the code on `main` at `43f9287` (15 December 2026). Nothing here is assumed.

## Shape

```mermaid
flowchart LR
    Browser["Browser\n7 HTML pages, 72 plain JS files"] -- "HTTP + WebSocket /ws/chat" --> App["Toyrag app\nFastAPI, ~60 routes"]
    App -- "ACP over stdio" --> Engine["goose or Hermes"]
    Engine -- "HTTP" --> Ollama["Ollama\nlocal models"]
    Engine -- "HTTPS" --> Api["25 API providers"]
    Engine -- "MCP" --> Mcp["MCP servers\nbrowser, WhatsApp, user's own"]
    App -- "SQLite" --> Chats[("chats.db\nchats, messages, FTS5")]
    App -- "SQLite" --> Memory[("memory.db\nmemories")]
    App -- "SQLite" --> Users[("users.db\nusers, sessions")]
    App -- "files" --> Library[("skills, plugins,\nagents, workflows")]
```

The app builds the whole prompt as text (`app/account_context.py`, `app/chat_prompt.py`) and sends it to the engine with `session/prompt`. The engine owns the model call and the tools.

## Memory and "RAG" today

| Part | Where | How it works |
|---|---|---|
| Account memory | `app/account_memory.py`, `memory.db` | Table `memories(id, account, text, created_at)`. The user says "تذكّر …". The newest 40 items, up to 500 characters each, go into every fresh prompt inside `<account>`. |
| Chat recall (removed since) | `chat_recall.py`, `chats.db` | SQLite FTS5 table `message_search(text)`. The user's message is cut into up to 12 words of 3+ letters, minus a small stop list, joined with `OR` and prefix `*`. The top 4 messages from other chats, 300 characters each, go into `<older_chats_that_may_help>`. |
| Chat history | `app/chat_history.py`, `app/chat_prompt.py` | When a new engine session starts, the last 12,000 characters of the chat are replayed into the prompt. |
| Account awareness | `app/account_context.py` | Lists MCP servers, plugins, skills, agents, workflows and WhatsApp state in `<account>`. |

There are no embeddings, no file or document ingestion, and no citations.

## Weaknesses

| # | Weakness | Effect |
|---|---|---|
| W1 | `chats` has no account column. `GET /api/chats`, `GET /api/chats/{id}/messages` and `DELETE /api/chats/{id}` do not check the owner, and recall searches every account's messages. | Any signed-in user can read or delete another user's chats, and one user's messages can reach another user's prompt. This must be fixed before any RAG work, because RAG makes the leak bigger. |
| W2 | Keyword only (FTS5 `unicode61`, the default tokenizer). | "سيارة" does not find "مركبة", "car" does not find "سيارة". Meaning is lost. |
| W3 | No Arabic normalization. | "إطار" and "اطار", "مدرسة" and "مدرسه", or a word with harakat, are different tokens. |
| W4 | `OR` of up to 12 prefix words, ranked by BM25. | Long messages match almost anything; short ones match on one common word. |
| W5 | The index is filled at search time (`rowid > max`) and never deletes. | A deleted chat stays searchable in `message_search`; the first search after many messages is slow. |
| W6 | One message is one unit. | A long reply is cut at 300 characters; the useful part is often later. |
| W7 | No files, plugins or notes can be searched. | The user cannot ask questions about their own documents, which is the main thing people expect from "RAG". |
| W8 | All 40 memories go into every fresh prompt. | Costs context on a 16K window and grows with use. |
| W9 | No sources in the reply. | The user cannot see where an answer came from or check it. |
| W10 | No measurement. | Nobody knows whether recall helps or hurts. |

## Frontend today

- 7 pages (`chat`, `agents`, `workflows`, `plugins`, `mcp`, `settings`, `login`), 72 JS files, 39 CSS files, no build step (ADR 002).
- Arabic RTL, light and dark, accent colors, IBM Plex Sans Arabic, tokens in `web/styles/tokens.css`.
- `tests/test_code_rules.py` keeps every file under 120 lines, every function under 20 lines, no comments, and no `innerHTML`-style sinks.
- The chat page talks to `/ws/chat` with these messages: client `message`, `permission_answer`; server `chat`, `text`, `tool`, `permission`, `notice`, `error`, `done`.

The no-build approach was right for 2 pages. At 7 pages with menus (`/`, `@`, `#`), cards, a streaming markdown view and many dialogs, the cost now shows: state is shared through the DOM, each page wires its own fetch and error handling, and there are no component tests.
