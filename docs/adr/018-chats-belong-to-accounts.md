# 018 Chats belong to accounts

Status: proposed

## Context

The `chats` table has no account column. `GET /api/chats`, `GET /api/chats/{id}/messages` and `DELETE /api/chats/{id}` do not check who owns the chat, and chat recall searches every account's messages. With sign-in on, one user can read or delete another's chats, and another user's words can reach a prompt. RAG would widen this.

## Decision

Add `account` to `chats`, fill old rows with the first user, check the owner on every chat route (404 when not theirs), and limit recall, team runs and workflows to the user's own chats. This ships before any RAG work. Every knowledge table carries `account` from the start, and the account always comes from the session cookie.

## Consequences

- A small migration on start.
- A two-user test runs on every commit for chats and knowledge.
