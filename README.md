<p align="center"><img src="docs/brand/logo/toyrag-lockup.svg" alt="Toyrag" width="420"></p>

<p align="center"><b>A private chat platform that runs on your own laptop, with your own skills, agents, workflows, plugins and MCP tools.</b></p>

<p align="center" dir="rtl">لابتوبك، ملصقاتك، ومساعدك على جهازك.</p>

<p align="center"><img src="docs/media/tour.gif" alt="A tour of Toyrag: the slash menu, the agents page, a workflow, the local model catalogue, API providers and a plugin" width="760"></p>

## Why Toyrag

- **Private by default.** The app listens on `127.0.0.1` only, and local models run through Ollama on your machine. Nothing leaves your laptop unless you pick an API model.
- **Local first, API when you choose.** Pick the model per chat, or per step inside a workflow: a local model for the first steps and an API model for the last one, for example. The model menu says where each message goes.
- **Arabic first.** The interface is right-to-left Arabic, and its typeface ships inside the app, so it reads the same offline and on any machine.
- **Yours to extend.** Write your own skills, agents and workflows, upload plugin zips, and add any MCP server by URL.
- **You stay in charge of tools.** With goose, every tool call shows a card in the chat that waits for your Allow or Reject. With Hermes, file edits and risky commands do.

<p dir="rtl">منصة محادثة خاصة على جهازك: نماذج محلية، وواجهة عربية، ومهاراتك ووكلاؤك وإضافاتك.</p>

## Features

- Chat with streaming replies
- Model picker: local Ollama models and API models, with a note that says where the message goes
- Type `/` to pick a skill for the next message
- Type `@` to pick one of 200 agents; it stays on for your messages until you remove it
- Pick as many agents as you want to run them as a team on one message, with one merged reply at the end
- Type `@teams agents=3` before your message and Toyrag picks the 3 agents that fit it
- Type `#` to run a workflow: steps in order, each with its own agent, local or API model and MCP servers
- Workflows page to make your own workflows, and My agents page to write your own agents
- Plugins page: upload a plugin zip, browse its files and read them; its skills show up in the `/` menu as `plugin:skill` and its agents in the `@` menu as `plugin:agent`
- Tools: the model can use goose tools and MCP tools, and every tool call shows a permission card
- Two engines: goose, light and the default, or Hermes Agent, stronger with tools but it needs a 64K context; pick one in Settings
- MCP page: paste an MCP server URL and its tools are ready from the next message
- Saved chats in the sidebar; reopen one and carry on, even with a different model
- Browser control: one button on the MCP page connects a browser MCP server
- Light and dark theme switch in the sidebar
- A tool-calling check that scores a local model before you trust it with tools

## Quick start with Docker

You need Docker Desktop.

<p><img src="docs/media/quickstart.gif" alt="Four commands: clone the repo, enter the folder, start the containers, pull a local model" width="760"></p>

```bash
git clone https://github.com/Muath477/toyrag.git
cd toyrag
docker compose up -d --build
docker compose exec ollama ollama pull qwen3.5:4b
```

Open http://localhost:8000 and pick the model from the menu under the message box. The settings page lists the local models that run well on a 16 GB laptop without a big graphics card and pulls them with one click: `qwen2.5:3b` for tools, `qwen3.5:4b` for general chat, `qwen2.5-coder:3b` for code and `qwen2.5:1.5b` for quick answers. Models bigger than 4B are hidden from the chat menu, because they are too slow on that kind of laptop.

Compose starts two containers: Toyrag and Ollama. Both ports are bound to `127.0.0.1`, so only your own machine can open them. Your chats, plugins, MCP servers, agents and workflows live in the `toyrag-data` volume, and the agent works inside the `./workspace` folder.

## Quick start on Windows

1. Install Docker Desktop and start it.
2. In the Toyrag folder run:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-windows.ps1
```

The script checks that Docker is running, starts both containers, waits for Ollama and Toyrag, pulls `qwen3.5:4b` if it is missing and opens http://localhost:8000. Only your own machine can open it.

## API models

API models are optional. Open **Settings** from the bottom of the sidebar and press **Add model**. Pick the company from a searchable list of 25 companies, each with its logo (OpenAI, Anthropic, Google Gemini, OpenRouter, xAI, DeepSeek, Qwen, Kimi, Mistral, Groq, Z.ai, MiniMax, Perplexity, Cohere, Hugging Face, GitHub Models and more), paste its key, and Toyrag asks the company for its current model list so you can search and pick one. A model that is not in the list can be typed by name. Companies that goose does not ship with are added as goose custom providers when you chat with them. The logos come from LobeHub Icons (MIT), see `web/brand/providers/LICENSE`. OpenRouter lists its models without a key, and through it you reach most other companies. The models show up in the menu under the message box, in their own group. The key is kept in the data volume, only your machine can read it, and the page never shows it again in full.

You can also set them in `.env` with `TOYRAG_API_MODELS=openai/gpt-4.1-mini` and the key that goose reads, such as `OPENAI_API_KEY`.

API models send your message outside your machine; local models do not.

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `OLLAMA_HOST` | `http://localhost:11434` | Where Ollama runs |
| `TOYRAG_API_MODELS` | empty | Comma list of `provider/model` |
| `TOYRAG_GOOSE_COMMAND` | `goose` | Command that starts goose |
| `TOYRAG_HERMES_COMMAND` | `hermes-acp` | Command that starts Hermes Agent over ACP |
| `TOYRAG_GOOSE_MODE` | `approve` | `approve` asks before every tool, `chat` turns tools off, `smart_approve` asks only for risky tools |
| `TOYRAG_SKILLS_FOLDER` | `skills` | Folder with built-in skills |
| `TOYRAG_AGENTS_FOLDER` | `agents` | Folder with built-in agents |
| `TOYRAG_WORKFLOWS_FOLDER` | `workflows` | Folder with built-in workflows |
| `TOYRAG_DATA_FOLDER` | `data` | Saved chats, uploaded plugins, MCP servers, your agents and workflows |
| `TOYRAG_WORK_FOLDER` | current folder | Folder the agent works in |
| `TOYRAG_OLLAMA_CONTEXT` | `16384` | How many tokens a local model reads at once. goose's own instructions take a big part of it, so a smaller value ends in a "conversation is too long" error |
| `TOYRAG_LOCAL_MAX_BILLIONS` | `4.5` | Biggest local model size, in billions, that shows in the chat menu and can be pulled |
| `TOYRAG_BROWSER_MCP_URL` | `http://browser:8931/mcp` in Docker | Browser MCP server added by the browser button |
| `TOYRAG_LOGIN` | `on` | `off` opens the app without a sign-in page |
| `GOOGLE_CLIENT_ID` | empty | Google OAuth client id for the Google button |
| `GOOGLE_CLIENT_SECRET` | empty | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | `http://localhost:8000/api/auth/google/callback` | Must match the redirect set in Google Cloud |

The Docker image sets the folders to `/skills`, `/agents`, `/workflows`, `/data` and `/workspace`.

## Sign in

The first time you open Toyrag it shows a sign-in page. Create an account with an email and a password; it is kept in `users.db` in the data folder and never leaves your machine. To use the Google button, make an OAuth client in Google Cloud and put its id, secret and redirect in `.env`. Chats are shared by every account on the same machine.

## Add a skill

Make a folder in `skills/` with a `SKILL.md` file:

```markdown
---
name: my-skill
description: One line that says what it does.
---
The instructions the model follows.
```

It shows up in the `/` menu.

## Add an agent

An agent is a narrow role for the model: one job, three steps, a few rules and the tools it may use. Small local models do better with a short, focused prompt and few tools, so each agent stays under 1,200 characters and most agents use no tools at all.

Toyrag ships 200 agents in 10 folders, 20 in each: `coding`, `web`, `data`, `devops`, `arabic-writing`, `english-writing`, `research`, `study`, `design`, `productivity`.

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

There are three ways to add one:

- Put a `.md` file in a folder inside `agents/`. The folder name is its category.
- Open **وكلائي** in the app and write a name, what it does, the tools it may use and its instructions. It is saved in `data/agents` and shows up in the `@` menu and in workflow steps.
- Upload a plugin with an `agents/` folder. Its agents show up as `plugin:agent`.

### Use agents in the chat

Type `@` in the message box to open the list. Type part of a name (`@debug`) or a folder name (`@study`) to narrow it, then pick one. The blue chip shows the chosen agent; click it to remove it. An agent works with a `/` skill in the same message.

Pick more than one agent to run them as a team. There is no limit on the number. Each agent answers the message in its own new goose session, one after the other, and its answer shows under its name. A last pass reads all the answers and writes one merged reply that keeps the useful points and says where the agents disagree.

The agents run one at a time so a laptop does not load several models at once. A team of 3 takes about 4 times as long as one agent. A big team also gives the merge pass a long prompt, and a small local model can lose details or run out of context.

To let Toyrag choose the team, start the message with `@teams agents=` and any number from 1 up:

```text
@teams agents=3 plan a one-week study plan for linear algebra
```

The model reads the list of agents and picks the ones that fit the message. Agents you picked from the `@` list count toward the number, and Toyrag fills the rest. If the model names fewer agents than asked, Toyrag fills the rest with the agents whose name and description share the most words with the message. The reply starts with a line that names the team.

## Add a workflow

A workflow is a list of steps that run in order. Each step has an agent, a model and MCP servers, and its answer goes to the next step. Start a message with `#` and the workflow name:

```text
#research-report local LLM tool calling in 2026
```

Toyrag ships 8 workflows: `research-report`, `code-fix`, `study-pack`, `linkedin-post`, `data-report`, `ui-review`, `idea-to-plan` and `job-apply`. They use the chat's model and no MCP servers.

Open **الورك فلو** to copy one, pick a model for each step and tick the MCP servers a step may use. Your workflows are saved in `data/workflows`. To ship one with the app, put a `.json` file in `workflows/`:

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

## Add a plugin

Open **البلوقنات** and upload a plugin `.zip`. Toyrag unpacks it into `data/plugins`, names it after the zip file, and lets you browse and read its files. Skills inside it show up in the `/` menu as `plugin:skill`, and agents in its `agents/` folder show up in the `@` menu as `plugin:agent`.

Uploads are checked before they are unpacked: at most 200 MB and 5,000 files, and no file path that leaves the plugin folder. Uploading a zip with the same name replaces the old plugin.

## MCP servers

Open **سيرفرات MCP** and paste a server URL. Its tools are ready from the next message, and every call still shows a permission card.

The Docker app runs inside a container, so `localhost` in an MCP URL means the container itself. To reach a server that runs on your Windows machine, use `http://host.docker.internal:PORT/...`.

### Browser control

`docker compose` starts a Playwright MCP browser next to Toyrag. Type "اربط <site>" in the chat (for example "اربط يوتيوب" or "اربط example.com") or press **وصّل المتصفح** on the MCP page, and the browser tools join the chat. Every browser action shows a permission card first. The browser runs hidden inside Docker, so sites that need you to sign in (Gmail, X, Instagram) can't be used through it. Browser tools need a model that calls tools well, such as `qwen3.5:4b` or an API model.

Outside Docker, run `npx @playwright/mcp@latest --port 8931` and set `TOYRAG_BROWSER_MCP_URL` to its address.

### Account memory and chat search

Every new chat gets a short note about your account: whether WhatsApp is linked, your MCP servers, plugins, skills, agents and the things you asked Toyrag to remember. Each message also brings a few matching lines from your older chats, found with SQLite full-text search, so no extra model runs.

These work in the chat even with a small model:

| Type | What happens |
|---|---|
| تذكّر أني أحب الردود القصيرة | Saves it to your account memory |
| وش تتذكر عني | Lists what Toyrag remembers |
| انسَ رقم 3 | Deletes memory number 3 from that list |
| اربط الواتساب / اربط الواتس | Shows the WhatsApp QR code |
| تعلّم أسلوبي من الواتساب | Reads your WhatsApp messages and learns how you write |
| شغّل الرد الآلي من 22 إلى 7 | Turns on the WhatsApp auto reply for those hours |
| وقّف الرد الآلي | Turns it off |
| ارسل لـ سارة: بجي بعد شوي | Finds the contact and shows a card. Nothing is sent until you press **أرسل** |
| وش آخر رسائل سارة | Shows the last 10 messages with that contact |

The empty chat shows buttons for these commands. Every reply has **نسخ** and **اسأل مرة ثانية** under it. The theme button at the bottom of the side menu picks dark, light or your device's mode, and one of five interface colors.

Through MCP the model also gets `send_whatsapp_message` and `read_whatsapp_chat`, and goose asks you before each call. WhatsApp status posts are not supported by the WhatsApp server yet.

## Pick the engine

Settings has an engine panel. goose is the default and asks before every tool. Hermes Agent is stronger with tools and skills, but it needs a model that reads 64K tokens, so on a 16 GB laptop use it with a small local model such as `qwen2.5:3b` or with an API model. Hermes asks before it edits a file or runs a dangerous command, and runs other commands without a card. More in [ADR 012](docs/adr/012-hermes-as-second-engine.md).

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

The chat tests use a small fake goose and a small fake Hermes with a fake model, so they run without Ollama or any real model.

## Status

Toyrag is an early release. The backend, the pages and the built-in skills, agents and workflows are covered by the tests above. These parts are **not tested yet**:

- Real Qwen models, or any real model, calling tools end to end. The tests use a fake goose and a fake model.
- Browser control through the Playwright MCP server.
- The Windows script `start-windows.ps1`.
- Hermes with a real Ollama model or a real API key. It was tried against a fake model server: replies, file-edit cards and dangerous-command cards worked.
- The interface in a real browser. The page tests check that each page loads its fonts, theme and logo, not clicks.

If you try any of these, open an issue with what worked and what did not.

## Project structure

```text
app/        backend: routes, chat socket, goose connection, models, skills, agents, workflows, plugins, MCP
web/        chat, plugins, MCP, agents and workflows pages, styles, fonts
skills/     built-in skills
agents/     200 built-in agents, one folder per category
workflows/  8 built-in workflows
tests/      tests with a fake goose
docs/       requirements, design, plan, decisions, brand and the project story
```

## Brand

The app uses the navy and crimson theme of local-hero, dark mode first, with a light mode on the sidebar button. See [ADR 011](docs/adr/011-local-hero-theme.md). Headings and body text both run on Alexandria, which covers Arabic and Latin in one family, so an Arabic sentence with an English word in it keeps one rhythm. The earlier sticker identity and its logo files are in [docs/brand](docs/brand/README.md).

## Docs

Start at [docs/README.md](docs/README.md) for the map, or jump straight in:

- [Requirements](docs/01-requirements.md)
- [Design](docs/03-design.md)
- [Plan](docs/04-plan.md)
- [Decisions](docs/adr/)
- [How the project was built](docs/story/index.html), day by day

## License

MIT. See [LICENSE](LICENSE). The fonts in `web/fonts` are under the SIL Open Font License; their license files sit next to them.
