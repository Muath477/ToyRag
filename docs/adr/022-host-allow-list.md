# 022 Answer only to known host names

Status: accepted

## Context

The origin check (ADR 010) compares the Origin header with the Host header. A website can point its own name at `127.0.0.1` after the page opens (DNS rebinding). Both headers then carry the same name, so the check passes. An audit did this in Chromium: the page registered an account and saved an MCP server with a shell command. Binding the port to `127.0.0.1` does not help, because the browser is on the same machine.

## Decision

Toyrag answers a request only when its Host is `localhost`, `127.0.0.1`, `[::1]` or a name in `TOYRAG_ALLOWED_HOSTS`, a list with commas. This covers pages, the API and the chat socket. The origin check stays.

## Consequences

- A website that points its name at the laptop gets refused before any route runs.
- Someone who opens Toyrag through a proxy or a private network name has to add that name in `.env`.
- The list does not open the port to the network. Docker still binds it to `127.0.0.1`.
- Health checks and the WhatsApp tools call `127.0.0.1`, so they keep working.
