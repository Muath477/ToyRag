# 005 Ask in the chat before every tool call

Status: accepted

## Context

Tools can change files and reach the network. The owner wants computer and browser access, with a prompt before risky steps.

## Decision

goose runs in `approve` mode by default. Each `session/request_permission` from goose becomes a card in the chat with the options goose offers. The reply waits until the user picks one. An unknown option answers `cancelled`.

## Consequences

- Nothing runs without a click, which is slower for long tasks.
- `TOYRAG_GOOSE_MODE=smart_approve` asks only for risky tools.

## Update (December 2026)

An open card now survives leaving the page. It waits 10 minutes and shows up again when the user comes back to the chat, then answers `cancelled`. There is no "always allow" for commands. `GOOSE_MODE=chat` was removed from this page because goose ignores it over ACP.

The card now shows the tool's input (for example the shell command) in a monospace block, cut to 2000 characters, so the user sees what they allow before they press.
