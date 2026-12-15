# 017 Retrieve in the app before the engine call

Status: proposed

## Context

Retrieval can happen in two places: the app searches and puts sources in the prompt, or the model calls a search tool when it decides to. The stress test found that small local models call tools badly.

## Options

1. The app searches on every message (when knowledge is on) and adds numbered sources to the prompt.
2. An MCP tool `search_knowledge` that the model calls.
3. Both.

## Decision

Option 1 now. Option 2 is added later for API models only, if most chats move to them (task X2).

## Consequences

- Works the same for goose, Hermes, local and API models, because it is only prompt text.
- Costs tokens on every message, so a hard budget is needed (2,000 tokens on a 16K local context).
- The model cannot search again mid-answer until the MCP tool exists.
