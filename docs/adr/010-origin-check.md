# 010 Refuse requests from other websites

Status: accepted

## Context

Toyrag runs on localhost and can run shell commands after a permission card. A page on any website the user visits can open `ws://localhost:8000/ws/chat` or post a form to the API, because the browser does not block these by default. That page could then send messages, answer its own permission cards and read saved chats.

## Decision

- The chat socket accepts a connection only with no Origin header, the Host's own origin, or `localhost` / `127.0.0.1` on the same port. Anything else is closed with code 1008 (`app/chat_socket.py`).
- Every POST, PUT, PATCH and DELETE request gets a 403 when its Origin host differs from the Host header, including Origin `null` (`app/origin_check.py`).

## Consequences

- Other websites can no longer drive the agent or upload plugins.
- Tools such as curl, which send no Origin, still work.
- A request with a forged Host header (DNS rebinding) is not covered here. [ADR 022](022-host-allow-list.md) adds the host allow list that covers it.
