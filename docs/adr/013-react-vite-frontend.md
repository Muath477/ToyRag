# 013 React and Vite for the interface

Status: proposed

## Context

ADR 002 chose plain HTML and JS with no build step, and said to revisit it once the interface grew past a handful of pages. It now has 7 pages, 72 JS files, three composer menus, cards, a streaming markdown view and dialogs, with state shared through the DOM and no component tests. The owner asked to move the interface to React.

## Options

1. Keep plain JS.
2. React with Vite, TypeScript, React Router and TanStack Query, served as static files by FastAPI.
3. Next.js or React Router framework mode with server rendering.
4. Vue or Svelte.

## Decision

Option 2. Vite 8, React 19.2, TypeScript with simple types, React Router 8 as a client-side router, TanStack Query 5 for REST data, one `useChatSocket` hook for the chat stream, `react-markdown` for replies, and the existing `tokens.css` for the look. The move follows the plan in `docs/architecture/07-migration-and-plan.md`: React at `/app`, one page at a time, old files deleted with each move, chat page last.

## Consequences

- A build step and Node 22.22+ are needed to build; Docker gets a Node stage. The Windows no-Docker script needs Node too.
- Types are generated from `/openapi.json`, so a backend change that breaks the interface fails the build.
- Component and end-to-end tests become possible.
- The code rules test covers `frontend/`. Components may be up to 40 lines (functions in helpers and hooks stay at 20). The owner confirms this limit or keeps 20 and splits more components.
- Supersedes ADR 002 once the chat page moves.
