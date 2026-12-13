# Toyrag

A private chat platform that runs on your own laptop. Arabic right-to-left interface, local models through Ollama, API models when you choose them, skills you call with `/`, and plugins you upload as zip files.

## What works today

- Chat with streaming replies
- Model picker: local Ollama models and API models, with a note that says where the message goes
- Type `/` to pick a skill for the next message
- Type `@` to pick one of 200 agents; it stays on for your messages until you remove it
- Pick as many agents as you want to run them as a team on one message, with one merged reply at the end
- Type `@teams agents=3` before your message and Toyrag picks the 3 agents that fit it
- Type `#` to run a workflow: steps in order, each with its own agent, local or API model and MCP servers
- Workflows page to make your own workflows, and My agents page to write your own agents
- Plugins page: upload a plugin zip, browse its files and read them; its skills show up in the `/` menu as `plugin:skill`
- Tools: the model can use goose tools and MCP tools, and every tool call shows a card in the chat that waits for your Allow or Reject
- MCP page: paste an MCP server URL and its tools are ready from the next message
- Saved chats in the sidebar; reopen one and carry on, even with a different model
- Browser control: one button on the MCP page connects a browser MCP server
- Light and dark theme switch in the sidebar, with the fonts bundled in the app

## Run it

You need Docker Desktop.

```bash
git clone https://github.com/Muath477/ToyRag.git
cd ToyRag
docker compose up -d --build
docker compose exec ollama ollama pull qwen3.5:4b
```

Open http://localhost:8000 and pick the model from the menu under the message box.

## API models (optional)

Copy `.env.example` to `.env`, add the key and list the models as `provider/model`:

```bash
TOYRAG_API_MODELS=openai/gpt-4.1-mini
OPENAI_API_KEY=your-key
```

Then run `docker compose up -d` again. API models send your message outside your machine; local models do not.

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `OLLAMA_HOST` | `http://localhost:11434` | Where Ollama runs |
| `TOYRAG_API_MODELS` | empty | Comma list of `provider/model` |
| `TOYRAG_GOOSE_COMMAND` | `goose` | Command that starts goose |
| `TOYRAG_GOOSE_MODE` | `approve` | `approve` asks before every tool, `chat` turns tools off, `smart_approve` asks only for risky tools |
| `TOYRAG_SKILLS_FOLDER` | `skills` | Folder with built-in skills |
| `TOYRAG_AGENTS_FOLDER` | `agents` | Folder with built-in agents |
| `TOYRAG_WORKFLOWS_FOLDER` | `workflows` | Folder with built-in workflows |
| `TOYRAG_DATA_FOLDER` | `data` | Saved chats, uploaded plugins, MCP servers, your agents and workflows |
| `TOYRAG_WORK_FOLDER` | current folder | Folder the agent works in |
| `TOYRAG_BROWSER_MCP_URL` | `http://localhost:8931/mcp` | Browser MCP server added by the browser button |

## Add a skill

Make a folder in `skills/` with a `SKILL.md` file:

```markdown
---
name: my-skill
description: One line that says what it does.
---
The instructions the model follows.
```

## Agents

An agent is a narrow role for the model: one job, three steps, a few rules and the tools it may use. Small local models do better with a short, focused prompt and few tools, so each agent stays under 1,200 characters and most agents use no tools at all.

Toyrag ships 200 agents in 10 folders, 20 in each: `coding`, `web`, `data`, `devops`, `arabic-writing`, `english-writing`, `research`, `study`, `design`, `productivity`.

Type `@` in the message box to open the list. Type part of a name (`@debug`) or a folder name (`@study`) to narrow it, then pick one. The blue chip shows the chosen agent; click it to remove it. An agent works with a `/` skill in the same message.

Pick more than one agent to run them as a team. There is no limit on the number. Each agent answers the message in its own new goose session, one after the other, and its answer shows under its name. A last pass reads all the answers and writes one merged reply that keeps the useful points and says where the agents disagree. The agents run one at a time so a laptop does not load several models at once, so a team of 3 takes about 4 times as long as one agent. A big team also gives the merge pass a long prompt, and a small local model can lose details or run out of context.

To let Toyrag choose the team, start the message with `@teams agents=` and any number from 1 up:

```text
@teams agents=3 plan a one-week study plan for linear algebra
```

The model reads the list of agents and picks the ones that fit the message. Agents you picked from the `@` list count toward the number, and Toyrag fills the rest. If the model names fewer agents than asked, Toyrag fills the rest with the agents whose name and description share the most words with the message. The reply starts with a line that names the team.

An agent file uses the same format as the agents inside plugins, so plugin agents load as they are:

```markdown
---
name: python-debugger
description: One line that says what it does.
tools: files, shell
---
You are a Python debugger.
...
```

`tools` is a list of tool kinds the agent may use: `none`, `files`, `shell` or `web`. `web` needs a search or fetch MCP server. Leave `tools` out to let the agent use any tool. The list is part of the prompt, so it guides the model; the permission card still asks before every tool call.

To add an agent, put a `.md` file in a folder inside `agents/`. The folder name is its category. Agents inside an uploaded plugin's `agents/` folder show up as `plugin:agent`.

## My agents

Open **وكلائي** to write your own agent: a name, what it does, the tools it may use and its instructions. It is saved in `data/agents` and shows up in the `@` menu and in workflow steps.

## Workflows

A workflow is a list of steps that run in order. Each step has an agent, a model and MCP servers, and its answer goes to the next step. Start a message with `#` and the workflow name:

```
#research-report local LLM tool calling in 2026
```

Toyrag ships 8 workflows: `research-report`, `code-fix`, `study-pack`, `linkedin-post`, `data-report`, `ui-review`, `idea-to-plan` and `job-apply`. They use the chat's model and no MCP servers. Open **الورك فلو** to copy one, pick a model for each step (for example a local model for the first steps and an API model for the last) and tick the MCP servers a step may use. A workflow file looks like this:

```json
{
  "name": "research-report",
  "description": "يبحث ثم يتحقق ثم يلخص",
  "steps": [
    {"agent": "web-researcher", "model": "", "mcp": ["search"], "task": "Find sources"},
    {"agent": "fact-checker", "model": "openrouter/deepseek-chat", "mcp": [], "task": "Check the facts"}
  ]
}
```

An empty `model` means the chat's model. Steps run one at a time, so a 3-step workflow takes about 3 replies of time.

## MCP servers inside Docker

The app runs inside a container, so `localhost` in an MCP URL means the container itself. To reach a server that runs on your Windows machine, use `http://host.docker.internal:PORT/...`.

## Run on Windows without Docker

1. Install Python 3.14 from python.org and tick "Add python.exe to PATH".
2. Install Ollama from ollama.com, then run `ollama pull qwen3.5:4b`.
3. Install the goose CLI in PowerShell:

```powershell
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/aaif-goose/goose/main/download_cli.ps1" -OutFile "download_cli.ps1"
.\download_cli.ps1
```

4. In the ToyRag folder run:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-windows.ps1
```

The script makes a `.venv`, installs the packages and starts Toyrag on http://localhost:8000. Only your own machine can open it.

## Browser control

Toyrag uses the Playwright MCP server to open pages, click and type. Run it on your machine in a second terminal (needs Node.js) and keep it open:

```bash
npx @playwright/mcp@latest --port 8931
```

Then open **سيرفرات MCP** and press **وصّل المتصفح**. Every browser action shows a permission card first. Set `TOYRAG_BROWSER_MCP_URL` if the server runs on another address. Use it with the Windows run above, so Toyrag and the browser server are on the same machine.

## Check a model before you trust it with tools

Small local models can miss tool calls. This check asks the model 20 questions in Arabic and English, twice, and counts how many times it picks the right tool with the right details, or no tool when none is needed:

```bash
python -m app.tool_check qwen3.5:4b
```

It needs Ollama running. A model passes at 26 of 40. Run it for each model you want to use with tools.

## Tests

```bash
pip install -r requirements-dev.txt
pytest
```

The chat tests use a small fake goose, so they run without a model.

## Project layout

```
app/      backend: routes, chat, goose connection, models, skills, plugins
web/      chat, plugins, MCP, agents and workflows pages, styles
skills/   built-in skills
agents/   built-in agents, one folder per category
workflows/ built-in workflows
tests/    tests
docs/     requirements, design, plan and decisions
```

## Docs

- [Requirements](docs/01-requirements.md)
- [Design](docs/03-design.md)
- [Plan](docs/04-plan.md)
- [Decisions](docs/adr/)

## License

MIT. See [LICENSE](LICENSE). The fonts in `web/fonts` are under the SIL Open Font License; their license files sit next to them.
