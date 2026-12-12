# Design

## Shape

One small web app in front of an agent engine. The app does the interface, skills and plugins. The engine does the model calls and, later, tools and MCP.

```mermaid
flowchart LR
    Browser["Browser\nchat.html / plugins.html"] -- "HTTP + WebSocket" --> App["Toyrag app\nFastAPI"]
    App -- "ACP over stdio" --> Goose["goose acp"]
    Goose -- "HTTP" --> Ollama["Ollama\nlocal Qwen"]
    Goose -- "HTTPS (opt-in)" --> Api["API provider"]
    App -- "files" --> Plugins[("plugins volume")]
    App -- "files" --> Skills[("skills folder")]
```

## Message flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Toyrag app
    participant G as goose acp
    B->>A: {text, modelId, skill}
    A->>A: add skill instructions to the prompt
    A->>G: session/prompt
    G-->>A: session/update (text chunks)
    A-->>B: {type: text}
    G->>A: result stopReason
    A-->>B: {type: done}
```

## Modules

| File | Job |
|---|---|
| `app/main.py` | Routes: pages, models, skills, plugins, chat socket |
| `app/settings.py` | Reads settings from environment variables |
| `app/chat_socket.py` | One chat connection: picks the model, builds the prompt, streams the reply |
| `app/goose_chat.py` | Starts `goose acp` and talks ACP (JSON-RPC over stdio) |
| `app/model_choices.py` | Lists local models from Ollama and API models from settings |
| `app/skill_library.py` | Finds `SKILL.md` files in the skills folder and in plugins |
| `app/plugin_upload.py` | Reads an upload, checks the zip and saves it safely |
| `app/plugin_library.py` | Lists saved plugins and reads their files |
| `web/chat.html` + `chat.js` | Chat page |
| `web/plugins.html` + `plugins.js` | Plugins page |
| `web/model-menu.js`, `web/slash-menu.js` | Model picker and `/` menu used by the chat page |
| `web/styles/` | Locked tokens, sidebar shared by both pages, one stylesheet per part |

## Folder layout

```
app/        backend, one file per topic
web/        one HTML and one JS file per page
skills/     skills shipped with Toyrag
tests/      pytest tests, with a fake goose for chat tests
docs/       requirements, design, plan, ADRs
```

## Known limits of slice 1

- goose runs in `chat` mode, so the model has no tools yet.
- Changing the model restarts goose, so the model starts the conversation fresh.
- A plugin skill sends its `SKILL.md` text only; files it points to are not read yet.
- Fonts fall back to system fonts until they are bundled.
