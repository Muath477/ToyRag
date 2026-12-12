# Requirements

Toyrag is a private chat platform that runs on one laptop. It looks and feels like a familiar AI chat app, reads Arabic right to left, and keeps conversations on the machine unless the user picks an outside model.

## Target machine

- Windows 11, Intel i7-11370H, 16 GB RAM, MX450 with 2 GB VRAM
- Runs with Docker Desktop

## Functional requirements

| ID | Requirement | Priority | Slice |
|---|---|---|---|
| REQ-01 | The user chats with a model in an Arabic right-to-left interface. | Must | 1 |
| REQ-02 | The user picks the model per message: a local Ollama model or an API model. | Must | 1 |
| REQ-03 | The interface says clearly whether the message stays on the machine or goes to an API. | Must | 1 |
| REQ-04 | Typing `/` lists skills and runs the chosen skill on the next message. | Must | 1 |
| REQ-05 | The user uploads a plugin zip, sees its files and reads their content. | Must | 1 |
| REQ-06 | Skills inside uploaded plugins appear in the `/` menu as `plugin:skill`. | Must | 1 |
| REQ-07 | The user adds an MCP server by pasting its URL. | Should | 2 |
| REQ-08 | The model can use the computer and the browser, and asks before each risky step. | Should | 2 |
| REQ-09 | Conversations are saved and can be reopened. | Should | 2 |
| REQ-10 | Switching model keeps the conversation history. | Could | 2 |

## Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-01 | All ports listen on 127.0.0.1 only. |
| NFR-02 | A local model is the default; API keys live in `.env`, never in the browser. |
| NFR-03 | Uploaded plugins are checked for unsafe paths, file count and size before they are saved. |
| NFR-04 | The first reply token from a 4B local model shows in under 10 seconds on the target machine. |
| NFR-05 | Every page passes WCAG 2.2 AA contrast with the locked design tokens. |
