# 6. The React frontend

## Stack

| Need | Choice | Why |
|---|---|---|
| Build | **Vite 8** | Released 12 March 2026, Rolldown bundler, the default for a React SPA; Node 20.19+ or 22.12+ |
| UI | **React 19.2** | What he asked for; the largest set of examples and libraries |
| Language | **TypeScript**, simple types only | Types come from the generated OpenAPI schema, so a renamed field breaks the build, not the screen. No generics or clever types in app code |
| Routing | **React Router 8**, plain client-side routing | Released 17 June 2026; FastAPI serves the files, so no server rendering is needed. Needs Node 22.22+ and React 19.2.7+ |
| Server data | **TanStack Query 5** | Caching, refetch and loading or error states for every REST call, written once |
| Chat stream | One hook, `useChatSocket` | The WebSocket protocol is Toyrag's own; a small reducer is clearer than a library |
| Local state | `useState`, `useReducer`, one `SessionContext` for user, theme and model | No Redux or Zustand; the app has little shared state |
| Markdown | `react-markdown` + `remark-gfm` | Replaces `markdown-view.js` and renders without raw HTML, which keeps the no-HTML-sink rule |
| Styles | The existing `tokens.css` and `accents.css`, plus one CSS file per component | Same look, same tokens, same light and dark switch; no UI kit to fight with RTL |
| Tests | Vitest + Testing Library; Playwright for a few end-to-end paths | Component tests did not exist before |

## Folder shape

```text
frontend/
  index.html
  vite.config.ts
  src/
    main.tsx
    routes.tsx
    api/schema.ts        generated
    api/client.ts        fetch with the session cookie and Arabic errors
    hooks/useChatSocket.ts
    hooks/useSources.ts
    pages/ChatPage.tsx
    pages/KnowledgePage.tsx
    pages/PluginsPage.tsx
    pages/AgentsPage.tsx
    pages/WorkflowsPage.tsx
    pages/McpPage.tsx
    pages/SettingsPage.tsx
    pages/LoginPage.tsx
    components/…         one component per file
    styles/tokens.css    moved from web/styles
```

One file per page, as in his other projects. Components keep the names the old JS files had where they map one to one (`PermissionCard`, `SlashMenu`, `ChatList`), so a reviewer can find the old and new side by side.

## RTL and theme

- `<html lang="ar" dir="rtl">` stays. The current CSS already uses logical properties (`margin-inline-start`, `inset-inline-end`), so it carries over.
- Code blocks, file paths and English model names get `dir="ltr"` inside their element. Mixed lines (an agent name then Arabic text, the bug noted after the README work) use `dir="auto"` on each paragraph of a reply.
- `theme.js` becomes a tiny inline script in `index.html` that sets `data-theme` and `data-accent` before React loads, so there is no flash of the wrong theme.

## Chat page in React

```mermaid
flowchart TB
    ChatPage --> Sidebar
    ChatPage --> MessageList
    ChatPage --> Composer
    MessageList --> UserBubble
    MessageList --> ReplyBubble
    ReplyBubble --> Markdown
    ReplyBubble --> ToolRows
    ReplyBubble --> SourceChips
    ReplyBubble --> PermissionCard
    Composer --> ModelMenu
    Composer --> SlashMenu
    Composer --> AgentMenu
    Composer --> WorkflowMenu
    Composer --> KnowledgeToggle
    SourceChips --> SourceDrawer
```

`useChatSocket` keeps one socket per tab and turns server messages into actions on one reducer: `chat`, `sources`, `text`, `tool`, `permission`, `citations`, `notice`, `error`, `done`. The reply bubble reads the current reply from that state. Permission answers go back through the same hook.

## New screens for knowledge

- **Knowledge page:** collections on the side, sources in the middle with status (queued, indexing with a bar, ready, failed with the reason), upload by drop or button, delete and re-index, and a search box that calls `/api/knowledge/search` so the user can see what the model would see.
- **In the composer:** a knowledge toggle with the chosen collections, shown as one chip, next to the model menu.
- **Under a reply:** numbered source chips. Clicking one opens a drawer with the passage, its heading and page, and a link to the whole source.

The look follows the current navy and crimson theme (ADR 011). The ui-ux plugin's design and review steps run on these new screens before they ship.

## Code rules for React

`tests/test_code_rules.py` grows to cover `frontend/src/**/*.ts(x)` and `*.css`:

- Every file ≤ 120 lines, no comments, no `dangerouslySetInnerHTML` (the React form of the HTML sink rule).
- Helpers and hooks: every function ≤ 20 lines, as today.
- Components: the function ≤ 40 lines, because JSX lays out one element per line. This is the one rule that changes, and ADR 013 asks the owner to confirm it. The other choice is to keep 20 and split more components.
