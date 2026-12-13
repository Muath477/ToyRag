# 002 FastAPI backend and a plain HTML and JS interface

Status: accepted

## Context

The owner knows Python and FastAPI. The interface has two pages, streams text and needs Arabic right-to-left layout.

## Options

1. FastAPI with plain HTML, CSS and ES modules.
2. FastAPI with React and a build step.
3. A desktop shell such as Tauri.

## Decision

Option 1. No build step, every page is one HTML file and one JS file, and the code stays readable for a beginner.

## Consequences

- Fewer tools to install and nothing to compile.
- If the interface grows past a handful of pages, revisit option 2.

## Update (December 2026)

The app now has 5 pages (chat, agents, workflows, plugins, MCP) and its JavaScript is split into small files by topic, such as `chat-list.js`, `permission-card.js` and `server-messages.js`. There is still no build step. `tests/test_code_rules.py` keeps every file under 120 lines, every function under 20 lines, and the code free of comments.
