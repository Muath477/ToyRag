# 004 Replay saved messages into a new goose session

Status: accepted

## Context

goose keeps the conversation inside its session. A new model, a new MCP server or reopening an old chat starts a new goose process, so the model would forget the chat.

## Options

1. Use goose `session/load` to restore its own session.
2. Save every message in Toyrag and send the earlier messages with the first prompt of a new session.

## Decision

Option 2. It works across models and providers, it does not depend on goose session files, and the saved chat is the same one the sidebar shows.

## Consequences

- Only the last 12,000 characters are sent, so very long chats lose their start.
- Tool results inside goose are not replayed, only the visible messages.
