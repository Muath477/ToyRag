<p align="center"><img src="docs/brand/logo/toyrag-lockup.svg" alt="Toyrag" width="420"></p>

<p align="center"><b>A private, Arabic-first chat platform that runs on your own laptop.<br>Local models through Ollama, API models when you choose, and your own skills, agents, workflows, plugins and MCP tools.</b></p>

<p align="center">
  <a href="#quick-start-with-docker">Quick start</a> ·
  <a href="#what-it-looks-like">What it looks like</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#features">Features</a> ·
  <a href="#status">Status</a> ·
  <a href="#whats-next">What's next</a> ·
  <a href="docs/README.md">Docs</a>
</p>

<p align="center"><img src="docs/media/chat.gif" alt="Typing an Arabic question and getting a streamed reply with a Python code block" width="860"></p>

## Why Toyrag

- **Private by default.** The app listens on `127.0.0.1` only, and local models run through Ollama on your machine. Your message leaves it only when you pick an API model, record your voice, or allow a connected tool to use it. See [What leaves your machine](#what-leaves-your-machine).
- **Local first, API when you choose.** Pick the model per chat, or per step inside a workflow: a small local model for the first steps and an API model for the last one.
- **Built for a normal laptop.** The settings page knows your RAM and graphics memory and marks each of 222 local models as fits, slow or won't run before you download it.
- **Arabic first.** The interface is right-to-left Arabic, and its typeface ships inside the app, so it reads the same offline and on any machine.
- **Yours to extend.** Skills with `/`, agents with `@`, workflows with `#`, plugin zips, and any MCP server by URL or by command.
- **You stay in charge of tools.** With goose, the default engine, every tool call shows a card that waits for your Allow or Reject before it runs.

## What it looks like

### Tools ask before they run

The model wants to list files in the work folder. Toyrag shows the tool and its arguments, waits for **Allow**, and the result comes back into the reply.

<p align="center"><img src="docs/media/tools.gif" alt="A permission card for a list-files tool call, the Allow button pressed, then the reply listing the files" width="860"></p>

### Skills, agents and workflows from the message box

`/` picks a skill, `@` picks one of 200 agents, `#` runs a workflow. Each menu filters as you type, and plugin skills show up next to the built-in ones.

<p align="center"><img src="docs/media/menus.gif" alt="The slash menu filtered to a plugin skill, the agent menu filtered to a Python debugger and a code reviewer, and the workflow menu" width="860"></p>

### A team of agents on one message

`@teams agents=3` lets Toyrag pick three agents that fit the message. Each one answers in its own session, one after the other, and a last pass merges their answers into one reply.

<p align="center"><img src="docs/media/team.gif" alt="A team of three agents answering a study plan request one by one, followed by a merged reply" width="860"></p>

### Local models that fit your laptop

Switch the engine between goose and Hermes, enter your RAM, search the catalogue, and download a model with one click while a progress bar runs.

<p align="center"><img src="docs/media/models.gif" alt="The engine panel switching between goose and Hermes, the device calculator, a search for qwen3 and a model download with a progress bar" width="860"></p>

### API models from 25 companies

Pick a company from a searchable list with logos, paste its key, and Toyrag fetches that company's current model list.

<p align="center"><img src="docs/media/api.gif" alt="The add model dialog: scrolling the provider list, searching for Anthropic, picking it and typing a key" width="860"></p>

### Plugins as zip files

Upload a plugin zip and read it from the inside: overview, files, skills, commands and agents, each in its own tab.

<p align="center"><img src="docs/media/plugin.gif" alt="Uploading a plugin zip, opening its card and moving through its tabs" width="860"></p>

### MCP servers by URL or by command

Paste a server URL, or give a command such as `npx -y ...` and Toyrag starts it. Its tools are ready from the next message. The same page connects a browser and WhatsApp.

<p align="center"><img src="docs/media/mcp.gif" alt="Adding a filesystem MCP server by an npx command and seeing it in the server list" width="860"></p>

### Dark, light and five colors

<p align="center"><img src="docs/media/theme.gif" alt="The theme panel switching between dark and light mode and between five interface colors" width="860"></p>

## How it works

```mermaid
flowchart LR
    UI["Browser<br>React · Arabic RTL pages"] -- "HTTP + WebSocket" --> APP["Toyrag backend<br>FastAPI · app/"]
    APP -- "ACP over stdio" --> ENGINE{"Engine"}
    ENGINE --> GOOSE["goose<br>default"]
    ENGINE --> HERMES["Hermes Agent<br>64K context"]
    GOOSE --> LOCAL["Ollama<br>local models"]
    HERMES --> LOCAL
    GOOSE --> API["API providers<br>OpenAI, Anthropic, Gemini, OpenRouter ..."]
    HERMES --> API
    GOOSE --> MCP["MCP servers<br>browser · WhatsApp · yours"]
    APP --> DATA[("data/<br>chats · users · memory · knowledge · plugins")]
```

- The backend is a FastAPI app. The chat runs over a WebSocket and streams the engine's reply word by word.
- Toyrag does not talk to the model itself. It starts an agent engine, goose or Hermes Agent, and speaks the Agent Client Protocol with it over stdio. The engine handles the model and the tools, and goose also handles the MCP servers; Toyrag handles the interface, the permission cards, skills, agents, teams, workflows and memory.
- Skills and agents are plain Markdown files with front matter, the same format plugins use, so a plugin's skills and agents load as they are.
- Chats, accounts and memory live in SQLite inside the data folder. Search over older chats uses SQLite full-text search, so recalling a past chat costs no model call.
- `docker compose` runs three containers: Toyrag, Ollama and a Playwright browser for browser control. Only Toyrag publishes a port, 8000, and it is bound to `127.0.0.1`.

## Tech stack

What runs today:

| Part | Technology |
| --- | --- |
| Backend | Python 3.14, FastAPI 0.168, Uvicorn, httpx |
| Frontend | React 19, Vite 8, TypeScript 7, React Router, TanStack Query and react-markdown, Arabic RTL with CSS logical properties |
| Agent engines | goose 1.64 (default) and Hermes Agent 0.19, both over the Agent Client Protocol on stdio |
| Local models | Ollama 0.40 with Qwen models such as `qwen3.5:4b` and `qwen2.5:3b` |
| API models | 25 providers, including OpenAI, Anthropic, Google Gemini and OpenRouter |
| Storage and search | SQLite for chats, accounts, memory and knowledge files. Search mixes FTS5 words and `sqlite-vec` vectors from `qwen3-embedding:0.6b`, with Arabic text normalization |
| File reading | `pdftotext` for PDF and docx2txt for Word |
| Tools | MCP servers, Playwright MCP for the browser, whatsapp-mcp-ts on Node 24 for WhatsApp |
| Sign in | Email and password, or Google OAuth |
| Tests | pytest 9, with a fake goose, a fake Hermes and a fake WhatsApp. Vitest, Testing Library and jsdom for the React pages |
| Run | Docker Compose with three containers: Toyrag, Ollama and the Playwright browser |
| CI | GitHub Actions builds the React pages, then runs both test suites on every push to `main` and every pull request |

Planned: browser tests with Playwright, and typed API calls generated by openapi-typescript.

## Features

**Chat**
- Streaming replies with Markdown: headings, lists, code blocks and inline code
- **Copy** and **Ask again** under every reply
- A working sign with a counter under the last message until the reply ends, and a stop button
- Saved chats in the sidebar, newest activity first; reopen one and carry on, even with a different model
- Search your chats and rename any of them
- A reply keeps running if you leave its chat, and you find it there when you come back
- Attach a file to a message, and the model reads it with that message
- A model menu under the message box that groups local and API models and says where the message goes

**Skills, agents, teams and workflows**
- Type `/` to pick a skill for the next message
- Type `@` to pick one of 200 agents in 10 categories; read them in the gallery and write your own on the agents page
- Pick several agents to run them as a team, with one merged reply at the end and no limit on the team size
- `@teams agents=N` lets Toyrag choose the N agents that fit the message
- Type `#` to run one of 8 built-in workflows, or build your own: each step has its own agent, model and MCP servers

**Models and engines**
- Two engines: goose, light and the default, or Hermes Agent, stronger with tools but needing a 64K context
- 222 local Ollama models in a searchable catalogue, each marked fits, slow or won't run for your RAM and graphics memory
- One-click model download with a progress bar
- 25 API companies with logos and live model lists; keys stay in your data folder
- A tool-calling check that scores a local model on 40 questions before you trust it with tools

**Plugins and MCP**
- Upload a plugin zip, browse and read its files, and switch it on or off; its skills and agents join the `/` and `@` menus
- Add MCP servers by URL or by a command such as `npx` or `python`
- Browser control through a Playwright MCP browser, with a card before every action
- WhatsApp through an MCP server: link with a QR code, read a chat, and send a message only after you press **أرسل** (send) on its card

**Knowledge**
- Make collections and upload PDF, Word (`.docx`), text, Markdown and code files into them
- Search a collection by words and meaning together, with the matching pieces shown
- Scanned PDFs, PDFs with a password and old `.doc` files are not read

**Account**
- Sign in with email and password, or with Google
- The first account is the owner, and only the owner changes the settings that affect the whole machine
- Account memory: tell it "remember that ..." and it carries that note into every new chat
- A few quick commands, such as listing what it remembers, that work without a model
- Dark, light or device theme, and five interface colors

## Quick start with Docker

On Windows, the [Windows quick start](#quick-start-on-windows) is easier. Here you need Git and Docker with Compose.

<p><img src="docs/media/quickstart.gif" alt="Four commands: clone the repo, enter the folder, start the containers, pull a local model" width="760"></p>

```bash
git clone https://github.com/Muath477/ToyRag.git
cd ToyRag
mkdir -p workspace
docker compose up -d --build
docker compose exec ollama ollama pull qwen3.5:4b
docker compose exec ollama ollama pull qwen3-embedding:0.6b
```

`mkdir` matters on Linux: without it Docker makes `workspace` as root, and the agent cannot write in it.

Open http://localhost:8000, create the first account, and pick the model from the menu under the message box. The settings page lists the local models that run well on a 16 GB laptop without a big graphics card and pulls them with one click: `qwen2.5:3b` for tools, `qwen3.5:4b` for general chat, `qwen2.5-coder:3b` for code and `qwen2.5:1.5b` for quick answers. You can download and pick a bigger model. Above 4.5B the menu marks it as heavy, because it is slow on that kind of laptop.

Compose starts three containers: Toyrag, Ollama and the Playwright browser. Toyrag starts after Ollama answers. Only Toyrag has a port on your machine, and it is bound to `127.0.0.1`, so other devices cannot open it. Your chats, plugins, MCP servers, agents and workflows live in the `toyrag-data` volume, and the agent works inside the `./workspace` folder.

### If you already have Ollama

Leave it as it is. Toyrag's Ollama runs inside Docker and does not use port 11434 on your machine, so the two do not clash. Their models are separate: a model you pulled in your own Ollama does not show in Toyrag. Pull it from the settings page or with `docker compose exec ollama ollama pull NAME`. If the laptop feels slow, close your own Ollama, because each copy loads its models into memory.

### Where files go

The agent can only write inside its work folder. In Docker that is `./workspace` next to this README; set `TOYRAG_WORKSPACE` in `.env` to use another folder, then run `docker compose up -d`. If a message names a path the app cannot reach, such as a Desktop path, Toyrag says so and saves the file by its name in the work folder.

After each reply Toyrag compares the work folder before and after. New and changed files show under the reply with a download link. If the model says it made a file and nothing changed, a warning shows instead.

## Quick start on Windows

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/), open it and wait until it says it is running.
2. Get the project, one of two ways:
   - **ZIP, no Git needed:** on the [GitHub page](https://github.com/Muath477/ToyRag) press **Code**, then **Download ZIP**. Right-click the file and choose **Extract All**.
   - **Git:** run `git clone https://github.com/Muath477/ToyRag.git`.
3. Open the folder that has `start-windows.ps1` in it. After a ZIP it can be one level down, in `ToyRag-main\ToyRag-main`.
4. Click the address bar of the folder window, type `powershell` and press Enter.
5. Run:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-windows.ps1
```

The first run builds the app and downloads the models, so it takes a while and several gigabytes. The script checks that Docker is running, starts the three containers, waits for Toyrag, pulls `qwen3.5:4b` and `qwen3-embedding:0.6b` if they are missing and opens http://localhost:8000. If something stops it, it says why in Arabic and English. Run it again after you fix the problem; it carries on from what is ready.

If Ollama already runs on Windows, the script says so and continues. See [If you already have Ollama](#if-you-already-have-ollama).

To update, run `git pull` or extract a new ZIP, then run the script again. Your chats stay, because they live in a Docker volume and not in the folder. Files the agent made are in `workspace`, so copy that folder over from the old one if you use a ZIP. Keep the same folder name when you extract a new ZIP: Docker names the volume after the folder, so a new name opens an empty Toyrag. Your old chats come back when you use the old name again.

## What leaves your machine

Chats, accounts, memory, uploaded files and their search index are saved on your machine. With a local model, the message and its reply stay there too. These send something out:

| When you | What goes out | To |
|---|---|---|
| Pick an API model | The message, the chat history and the matching pieces of your files and memory | That company |
| Record your voice | The recording, even when the chat uses a local model | Groq or OpenAI, with your own key |
| Allow a tool or connect an MCP server | What the tool needs, such as a web address or a command | The site or server behind it |
| Link WhatsApp | Messages you send and automatic replies | WhatsApp |
| Sign in with Google | The sign-in itself | Google |
| Download or update | Requests for models, images and packages | Ollama, GitHub, Docker and package sites |

The note under the message box says where the message goes. API keys are saved as plain text in the data volume, so anyone who can open your Docker data can read them.

## API models

API models are optional. Open **Settings** from the bottom of the sidebar and press **Add model**. Pick the company from a searchable list of 25 companies, each with its logo (OpenAI, Anthropic, Google Gemini, OpenRouter, xAI, DeepSeek, Qwen, Kimi, Mistral, Groq, Z.ai, MiniMax, Perplexity, Cohere, Hugging Face, GitHub Models and more), paste its key, and Toyrag asks the company for its current model list so you can search and pick one. A model that is not in the list can be typed by name. Companies that goose does not ship with are added as goose custom providers when you chat with them. The logos come from LobeHub Icons (MIT), see `web/brand/providers/LICENSE`. OpenRouter lists its models without a key, and through it you reach most other companies. The models show up in the menu under the message box, in their own group. The key is kept in the data volume, and the page never shows it again in full.

You can also set them in `.env` with `TOYRAG_API_MODELS=openai/gpt-4.1-mini` and the key that goose reads, such as `OPENAI_API_KEY`.

With an API model, your message and the chat history go to that company. See [What leaves your machine](#what-leaves-your-machine).

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `OLLAMA_HOST` | `http://localhost:11434` | Where Ollama runs |
| `TOYRAG_API_MODELS` | empty | Comma list of `provider/model` |
| `TOYRAG_GOOSE_COMMAND` | `goose` | Command that starts goose |
| `TOYRAG_HERMES_COMMAND` | `hermes-acp` | Command that starts Hermes Agent over ACP |
| `TOYRAG_GOOSE_MODE` | `approve` | `approve` asks before every tool, `smart_approve` asks only for risky tools |
| `TOYRAG_SKILLS_FOLDER` | `skills` | Folder with built-in skills |
| `TOYRAG_AGENTS_FOLDER` | `agents` | Folder with built-in agents |
| `TOYRAG_WORKFLOWS_FOLDER` | `workflows` | Folder with built-in workflows |
| `TOYRAG_EMBED_MODEL` | `qwen3-embedding:0.6b` | Ollama model that turns text into vectors for search |
| `TOYRAG_EMBED_DIMENSIONS` | `1024` | Vector size asked from that model |
| `TOYRAG_DATA_FOLDER` | `data` | Saved chats, uploaded plugins, MCP servers, your agents and workflows |
| `TOYRAG_WORK_FOLDER` | current folder | Folder the agent works in |
| `TOYRAG_WORKSPACE` | `./workspace` | Docker only: the folder on your machine that the agent works in, such as `C:/Users/you/projects` |
| `TOYRAG_OLLAMA_CONTEXT` | `16384` | How many tokens a local model reads at once. goose's own instructions take a big part of it, so a smaller value ends in a "conversation is too long" error |
| `TOYRAG_OLLAMA_KEEP_ALIVE` | `1h` | Docker only: how long Ollama keeps a model in memory after the last message |
| `TOYRAG_LOCAL_MAX_BILLIONS` | `4.5` | Local models above this size, in billions, are marked as heavy. You can still pull and pick them |
| `TOYRAG_BROWSER_MCP_URL` | `http://browser:8931/mcp` in Docker | Browser MCP server added by the browser button |
| `TOYRAG_LOGIN` | `on` | `off` opens the app without a sign-in page |
| `TOYRAG_ALLOWED_HOSTS` | empty | Extra host names, with commas between them, that may open Toyrag. `localhost` and `127.0.0.1` always work |
| `TOYRAG_FLASH_MEMORY` | `on` | `off` stops Toyrag from saving facts about you from your messages by itself |
| `GOOGLE_CLIENT_ID` | empty | Google OAuth client id for the Google button |
| `GOOGLE_CLIENT_SECRET` | empty | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | `http://localhost:8000/api/auth/google/callback` | Must match the redirect set in Google Cloud |

The Docker image sets the folders to `/skills`, `/agents`, `/workflows`, `/data` and `/workspace`.

## Sign in

The first time you open Toyrag it shows a sign-in page. Create an account with an email and a password; it is kept in `users.db` in the data folder. To use the Google button, make an OAuth client in Google Cloud and put its id, secret and redirect in `.env`.

### The first account is the owner

Create your own account first. Whoever registers first owns the machine's settings, and other accounts can chat with their own chats, memory and files.

| Only the owner | Every account |
|---|---|
| WhatsApp: linking, reading, sending and auto reply | Chats, search and rename |
| Add, change or delete MCP servers, and see their list | Its own memory and knowledge files |
| Upload, switch or delete plugins | Skills, agents and workflows |
| API companies, keys and API models | Picking any model that is ready |
| Switch the engine and download local models | Theme and colors |

Someone else who tries gets «هذا الإعداد لصاحب الجهاز بس.». API keys the owner saved are used for every account's messages. In the chat, other accounts get answers without tools: no commands, no file writes and no MCP servers. With `TOYRAG_LOGIN=off` there are no accounts, and whoever opens the app can change everything. More in [ADR 021](docs/adr/021-first-account-is-the-owner.md).

### Open Toyrag by another name

Toyrag answers only when the address is `localhost` or `127.0.0.1`. This stops a website from pointing its own name at your machine and using Toyrag through your browser. If you put Toyrag behind a proxy or a private network name, add that name in `.env` and run `docker compose up -d`:

```text
TOYRAG_ALLOWED_HOSTS=toyrag.home,my-laptop
```

This setting does not open the port to your network; Docker still binds it to `127.0.0.1`. More in [ADR 022](docs/adr/022-host-allow-list.md).

## Chats

- **Search:** type in the search box above the chat list to find a chat.
- **Rename:** give a chat your own title, up to 80 characters.
- **Running chats:** you can open another chat while a reply is being written. The first chat keeps going, and opening it again shows that it is still working, then the full reply. A chat answers one message at a time, so a second message waits until the reply ends or you stop it.
- **Permission cards:** a card needs you on the page. If you leave while one is open, the reply stops there and the saved text says so. Nothing runs without your answer.

## Files in your chats

Press the attach button to add a file to a message, or open the knowledge page to build a collection you can use in any chat. Toyrag reads PDF, Word (`.docx`), text, Markdown and code files.

A file attached to a message goes to the model with that message. After that it is searched like your other files, and the reply cites the pieces it used.

Toyrag reads the text inside a PDF. A scanned page is a picture, so it has no text to read. PDFs with a password and old `.doc` files are refused; save the `.doc` as `.docx` first. A few joined Arabic letters can come out swapped from some PDFs, so check exact names and numbers against the original.

Reading PDF outside Docker needs the `pdftotext` command, from the `poppler-utils` package on Debian and Ubuntu. The Docker image has it.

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

The agents page has a gallery of all of them, under Arabic category names. Search it by name, category or description, then start a chat with the agent you want.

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
- Open **الوكلاء** in the app and write a name, what it does, the tools it may use and its instructions. It is saved in `data/agents` and shows up in the `@` menu and in workflow steps.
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

Open **سيرفرات MCP** and either paste a server URL or pick **أمر يشغّله Toyrag** and type the command that starts the server, such as `npx -y package-name`. The Docker image has Python and Node, so `python` and `npx` commands run. The tools are ready from the next message, and every call still shows a permission card.

The Docker app runs inside a container, so `localhost` in an MCP URL means the container itself. To reach a server that runs on your Windows machine, use `http://host.docker.internal:PORT/...`.

### Browser control

`docker compose` starts a Playwright MCP browser next to Toyrag. Type "اربط <site>" in the chat (for example "اربط يوتيوب" or "اربط example.com") or press **وصّل المتصفح** on the MCP page, and the browser tools join the chat. Every browser action shows a permission card first. The browser runs hidden inside Docker, so sites that need you to sign in (Gmail, X, Instagram) can't be used through it. Browser tools need a model that calls tools well, so [check it first](#check-a-model-before-you-trust-it-with-tools) or use an API model.

Outside Docker, run `npx @playwright/mcp@latest --port 8931` and set `TOYRAG_BROWSER_MCP_URL` to its address.

### Account memory and chat search

Every new chat gets a short note about your account: whether WhatsApp is linked, your MCP servers, plugins, skills, agents and the things you asked Toyrag to remember. Every chat and memory belongs to the signed-in account, so other accounts cannot open or search it in the app. Each message brings up to 6 matching pieces from your files and memory. Pieces of older chats join only when you ask about the past, such as "وش قلت لك قبل عن السيارة", or mention a chat with `&`, so an old answer does not slip into a new chat. Toyrag finds them with SQLite full-text search and with vectors from `qwen3-embedding:0.6b`, then mixes both lists. Arabic words are normalized first, so harakat, alef forms and Arabic digits do not stop a match. The reply cites them as [1], [2], and the cited sources show under it. Without the embedding model, the search still works with words only.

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

Settings has an engine panel. goose is the default and asks before every tool. Hermes Agent is stronger with its own tools and skills, but it needs a model that reads 64K tokens, so on a 16 GB laptop use it with a small local model such as `qwen2.5:3b` or with an API model. Hermes asks before it edits a file or runs a dangerous command, and runs other commands without a card. In the Docker image Hermes does not use MCP servers, so the browser, WhatsApp and your own servers need goose. More in [ADR 012](docs/adr/012-hermes-as-second-engine.md).

## Check a model before you trust it with tools

Small local models can miss tool calls. This check asks the model 20 questions in Arabic and English, twice, and counts how many times it picks the right tool with the right details, or no tool when none is needed:

```bash
docker compose exec toyrag python -m app.tool_check qwen3.5:4b
```

The model has to be downloaded first. Without Docker, run `python -m app.tool_check qwen3.5:4b` in the project folder with Ollama running. A model passes at 26 of 40. Run it for each model you want to use with tools.

## Check the search

Write your own questions in `workspace/rag-eval/questions.jsonl` and put the files they ask about in `workspace/rag-eval/files/`. The `workspace` folder is not in git, so they stay on your machine. Then run:

```bash
docker compose exec toyrag python -m app.rag_check --set /workspace/rag-eval/questions.jsonl --mode all
```

It shows Recall@6 and MRR@10 for words only, vectors only and both mixed, and saves the numbers in `rag-check/` inside the data volume. The check builds its own index in a temporary folder, so your chats are not touched. The format is in [docs/architecture/04-rag-evaluation.md](docs/architecture/04-rag-evaluation.md), and `tests/rag_eval/questions-small.jsonl` is a small example.

## Tests

You need Python 3.14 and Node 24. Build the React pages first, because some backend tests open the built files.

```bash
cd frontend
npm ci
npm run build
npm test
cd ..
pip install -r requirements-dev.txt
python -m pytest
```

GitHub Actions runs the same steps on every push to `main` and every pull request, in `.github/workflows/tests.yml`.

To work on the React pages with live reload, run the app, then `npm run dev` inside `frontend` and open http://localhost:5173/login. Docker builds the React pages by itself.

The chat tests use a small fake goose and a small fake Hermes with a fake model, so they run without Ollama or any real model.

## Status

Toyrag is an early release. The backend, the pages and the built-in skills, agents and workflows are covered by 651 backend tests and 203 React tests in `frontend/src/tests`. These parts are **not tested yet**:

- Real Qwen models, or any real model, calling tools end to end. goose 1.64.0 was run only with a scripted model.
- Browser control through the Playwright MCP server.
- The Windows script `start-windows.ps1`, and the Docker images built from this version.
- Hermes with a real Ollama model or a real API key. It was tried against a fake model server: replies, file-edit cards and dangerous-command cards worked.
- WhatsApp against a real phone. The tests use a fake WhatsApp server.
- The React pages in Safari and Firefox. The React tests run in jsdom, and the pages were looked at by hand in Chromium.

The GIFs in this README were recorded from the running app in a headless Chromium. The pages, menus, cards, settings and the backend behind them are the real ones; the model replies and the Ollama downloads come from small scripted stand-ins, because no model could be downloaded on the machine that recorded them.

Known issue: in a team reply, an agent's name heading (`— @math-solver —`) can turn the line under it left-to-right.

If you try any of these, open an issue with what worked and what did not.

## What's next

The next version is being built in steps. The full plan, with diagrams, the API contract, risks and small tasks in order, is in [docs/architecture](docs/architecture/README.md). Each decision has its own record, from [ADR 013](docs/adr/013-react-vite-frontend.md) to [ADR 022](docs/adr/022-host-allow-list.md), all accepted.

- **Chats belong to accounts.** Done. Every chat, search and memory query is filtered by the signed-in account. See [ADR 018](docs/adr/018-chats-belong-to-accounts.md).
- **A local RAG system.** Done for chats, memory and uploaded files, PDF and Word included. Files and past chats are split into small pieces, turned into vectors by `qwen3-embedding:0.6b` in Ollama, and stored with `sqlite-vec` beside an FTS5 word index in one SQLite file. Search mixes both lists, Arabic text is normalized first (harakat, alef forms, taa marbuta, Arabic digits), and the reply shows numbered sources you can open.
- **Measured, not guessed.** A set of 60 Arabic and English questions checks the search before and after each change. A reranker is added only if those numbers ask for it.
- **FastAPI stays.** The backend keeps its routes and WebSocket, and gains a small set of new ones for files, sources and citations.
- **The interface moves to React.** Done. Every page, the chat included, runs on React with Vite and TypeScript.

## Project structure

```text
app/        backend: routes, chat socket, goose connection, models, skills, agents, workflows, plugins, MCP
frontend/   React pages, built with Vite into frontend/dist
web/        shared styles, fonts, logo and the theme script
skills/     built-in skills
agents/     200 built-in agents, one folder per category
workflows/  8 built-in workflows
tests/      tests with a fake goose, a fake Hermes and a fake WhatsApp
docs/       requirements, design, plan, decisions, brand, the project story and the README GIFs
```

## Brand

The app uses the navy and crimson theme of local-hero, dark mode first, with a light mode on the sidebar button. See [ADR 011](docs/adr/011-local-hero-theme.md). Headings and body text both run on IBM Plex Sans Arabic, which covers Arabic and Latin in one family and shares its drawing with the IBM Plex Mono used for code, so an Arabic sentence with an English word in it keeps one rhythm. The earlier sticker identity and its logo files are in [docs/brand](docs/brand/README.md).

## Docs

Start at [docs/README.md](docs/README.md) for the map, or jump straight in:

- [Requirements](docs/01-requirements.md)
- [Design](docs/03-design.md)
- [Plan](docs/04-plan.md)
- [Architecture plan](docs/architecture/README.md) for React, the backend and the local RAG system
- [Decisions](docs/adr/)
- [How the project was built](docs/story/index.html), day by day

## License

MIT. See [LICENSE](LICENSE). The fonts in `web/fonts` are under the SIL Open Font License; their license files sit next to them.
