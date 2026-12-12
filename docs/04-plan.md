# Plan

## Slice 1: done

Chat page, model picker (local or API), `/` skills, plugin upload and file viewer, Docker Compose. Covers REQ-01 to REQ-06.

## Next slices

| Slice | Goal | Requirements | Main risk |
|---|---|---|---|
| 2 | Turn on goose tools and show each permission request as a card in the chat | REQ-08 | Small local models call tools badly |
| 3 | Add an MCP server by URL and pass it to `session/new` | REQ-07 | Only real MCP servers can be added, not any website |
| 4 | Save chats in SQLite and keep history on model switch with `session/load` | REQ-09, REQ-10 | Session format changes between goose versions |
| 5 | Bundle the three fonts and finish the dark theme | NFR-05 | None |

## Check before slice 2

Run the blind tool-calling test from the idea document on `qwen3.5:4b` and `qwen3.5:9b`. If neither passes, slice 2 uses API models for tools and keeps local models for plain chat.
