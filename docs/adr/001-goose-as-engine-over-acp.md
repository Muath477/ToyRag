# 001 Use goose as the agent engine, over ACP

Status: accepted

## Context

Toyrag needs model calls to Ollama and to API providers, tool calling, MCP servers and permission prompts. Writing a tool loop from scratch is the riskiest part of the project, and small local models are weak at tool calling.

## Options

1. Write our own loop against Ollama and each API.
2. Use goose and call its internal server API.
3. Use goose through the Agent Client Protocol (`goose acp`).

## Decision

Option 3. ACP is a published protocol (JSON-RPC over stdio) with streaming text, MCP servers per session and a `session/request_permission` request that maps straight to an in-chat permission prompt.

## Consequences

- Toyrag stays small: it starts a process and reads lines.
- goose must be installed in the image.
- A model switch restarts the process until we use `session/load`.
