# Plan

## Done

| Slice | What | Requirements |
|---|---|---|
| 1 | Chat page, model picker, `/` skills, plugin upload and viewer, Docker Compose | REQ-01 to REQ-06 |
| 2 | goose tools with a permission card per tool call, MCP servers by URL, saved chats, history kept on model switch | REQ-07 to REQ-10 |
| 2b | 200 built-in agents in 10 categories, `@` agent picker, agents from plugins | - |
| 2c | Team run: any number of agents on one message, one after the other, then one merged reply; `@teams agents=n` lets the model pick the team | - |
| 2d | Workflows: steps with their own agent, local or API model and MCP servers, run with `#name`; workflows page and my agents page | - |
| 3a | Tool-calling check: 20 cases in Arabic and English, run twice per model, pass at 26 of 40 (`python -m app.tool_check MODEL`) | - |
| 4 | Browser control: one button on the MCP page adds the Playwright MCP server; every browser action asks first | - |
| 5 | Fonts bundled in `web/fonts`, dark theme switch in the sidebar | - |
| 6 | Plugin skills grouped by plugin in the `/` menu; `/review` also finds `code:review` | - |
| 7 | Run on Windows without Docker with `start-windows.ps1`; MIT license | - |

## Checked with the real goose

goose 1.63.0 ran through Toyrag with a stand-in model server: plain chat, a shell tool with Allow and with Reject, a workflow, a team of 2 agents and an MCP server added by URL. The permission buttons showed raw option names, so they now show Arabic labels.

## Next

| Slice | Goal | Main risk |
|---|---|---|
| 3b | Run the tool-calling check on `qwen2.5:3b` and `qwen3.5:4b` on the laptop, then set the default model and goose mode from the result | Small local models call tools badly |
| 8 | Open every page in a real browser on the laptop and fix what looks wrong | The pages were checked in code, not on a screen |
