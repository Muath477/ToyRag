# Toyrag

A private chat platform that runs on your own laptop. Arabic right-to-left interface, local models through Ollama, API models when you choose them, skills you call with `/`, and plugins you upload as zip files.

## What works today

- Chat with streaming replies
- Model picker: local Ollama models and API models, with a note that says where the message goes
- Type `/` to pick a skill for the next message
- Plugins page: upload a plugin zip, browse its files and read them; its skills show up in the `/` menu as `plugin:skill`
- Tools: the model can use goose tools and MCP tools, and every tool call shows a card in the chat that waits for your Allow or Reject
- MCP page: paste an MCP server URL and its tools are ready from the next message
- Saved chats in the sidebar; reopen one and carry on, even with a different model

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
| `TOYRAG_DATA_FOLDER` | `data` | Saved chats, uploaded plugins and MCP servers |
| `TOYRAG_WORK_FOLDER` | current folder | Folder the agent works in |

## Add a skill

Make a folder in `skills/` with a `SKILL.md` file:

```markdown
---
name: my-skill
description: One line that says what it does.
---
The instructions the model follows.
```

## MCP servers inside Docker

The app runs inside a container, so `localhost` in an MCP URL means the container itself. To reach a server that runs on your Windows machine, use `http://host.docker.internal:PORT/...`.

## Run without Docker

Needs Python 3.13, Ollama and the goose CLI on your PATH.

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

## Tests

```bash
pip install -r requirements-dev.txt
pytest
```

The chat tests use a small fake goose, so they run without a model.

## Project layout

```
app/      backend: routes, chat, goose connection, models, skills, plugins
web/      chat page, plugins page, styles
skills/   built-in skills
tests/    tests
docs/     requirements, design, plan and decisions
```

## Docs

- [Requirements](docs/01-requirements.md)
- [Design](docs/03-design.md)
- [Plan](docs/04-plan.md)
- [Decisions](docs/adr/)
