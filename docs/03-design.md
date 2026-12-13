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
    App -- "SQLite" --> History[("chats.db")]
    Goose -- "HTTP" --> Mcp["MCP servers"]
```

## Message flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Toyrag app
    participant G as goose acp
    B->>A: {text, modelId, skill, agents}
    A->>A: add skill and agent instructions to the prompt
    A->>G: session/prompt
    G-->>A: session/update (text chunks, tool calls)
    A-->>B: {type: text} / {type: tool}
    G->>A: session/request_permission
    A-->>B: {type: permission}
    B->>A: {type: permission_answer}
    A->>G: selected option or cancelled
    G->>A: result stopReason
    A-->>B: {type: done}
```

## Modules

| File | Job |
|---|---|
| `app/main.py` | Routes: pages, models, skills, plugins, chat socket |
| `app/settings.py` | Reads settings from environment variables |
| `app/chat_socket.py` | WebSocket loop: reads client messages and sends them to the connection |
| `app/chat_connection.py` | One browser connection: picks the chat and model, streams the reply, asks for permission |
| `app/chat_prompt.py` | Adds skill instructions and earlier messages to the prompt |
| `app/chat_history.py` | Saves chats and messages in SQLite |
| `app/goose_chat.py` | Starts `goose acp` and talks ACP (JSON-RPC over stdio) |
| `app/goose_updates.py` | Reads text, tool and permission messages from goose |
| `app/mcp_servers.py`, `app/mcp_routes.py` | Saves MCP servers and serves the MCP API |
| `app/model_choices.py` | Lists local models from Ollama and API models from settings |
| `app/skill_library.py` | Finds `SKILL.md` files in the skills folder and in plugins |
| `app/agent_library.py` | Finds agent `.md` files in the agents folder and in plugins, and adds the chosen agent to the prompt |
| `app/team_run.py` | Runs several agents one after the other, each in a new goose session, then a last pass that merges their answers |
| `app/team_pick.py` | Reads `@teams agents=n`, asks the model to pick n agents from the list in a quiet goose session, and fills any gap by shared words |
| `app/chat_request.py` | Reads one chat message into text, skill, agents, team size and workflow, and sends it to one agent, a team or a workflow |
| `app/agent_maker.py`, `app/agent_routes.py` | Checks and saves the user's own agents in `data/agents` and serves the agents API |
| `app/workflow_library.py`, `app/workflow_routes.py` | Reads built-in and user workflows, checks a new one and serves the workflows API |
| `app/workflow_run.py` | Reads `#name`, runs each step in a new goose session with its own agent, model and MCP servers, and passes each result to the next step |
| `app/front_matter.py` | Reads the `---` header of skill and agent files |
| `app/plugin_upload.py` | Reads an upload, checks the zip and saves it safely |
| `app/plugin_library.py` | Lists saved plugins and reads their files |
| `web/chat.html` + `chat.js` | Chat page |
| `web/plugins.html` + `plugins.js` | Plugins page |
| `web/mcp.html` + `mcp.js` | MCP servers page |
| `web/agents.html` + `agents.js` | My agents page |
| `web/workflows.html` + `workflows.js`, `web/workflow-steps.js` | Workflows page and its step editor |
| `web/model-menu.js`, `web/slash-menu.js`, `web/agent-menu.js`, `web/agent-chips.js`, `web/workflow-menu.js`, `web/composer-menus.js` | Model picker, `/` skills menu, `@` agents menu and `#` workflows menu used by the chat page |
| `web/message-view.js`, `web/permission-card.js`, `web/chat-list.js` | Messages, permission cards and saved chats on the chat page |
| `web/styles/` | Locked tokens, sidebar shared by both pages, one stylesheet per part |

## Folder layout

```
app/        backend, one file per topic
web/        one HTML and one JS file per page
skills/     skills shipped with Toyrag
agents/     200 agents shipped with Toyrag, one folder per category
workflows/  workflows shipped with Toyrag, one JSON file each
data/       chats, plugins, MCP servers, the user's agents and workflows
tests/      pytest tests, with a fake goose for chat tests
docs/       requirements, design, plan, ADRs
```

## Known limits

- goose sees a skill's `SKILL.md` text only; files it points to are read only if the model asks for them with a tool.
- A new goose session gets the last 12,000 characters of the chat, not the whole chat.
- Computer and browser control is what goose and MCP servers offer from inside the container; there is no control of the Windows desktop yet.
- An agent's tool list is a rule in the prompt, not a hard limit; goose still offers every tool and the permission card still asks.
- A team run starts a new goose session for each agent and runs them one at a time, so it is slow on a laptop; the merge pass sees each agent's answer, not its tool calls.
- A workflow step sees the previous step's answer and the message, not the earlier steps or their tool calls.
- Fonts are bundled in `web/fonts` (Lalezar, Rubik, IBM Plex Mono), so the UI works offline.
