# Plan

## Done

| Slice | What | Requirements |
|---|---|---|
| 1 | Chat page, model picker, `/` skills, plugin upload and viewer, Docker Compose | REQ-01 to REQ-06 |
| 2 | goose tools with a permission card per tool call, MCP servers by URL, saved chats, history kept on model switch | REQ-07 to REQ-10 |
| 2b | 200 built-in agents in 10 categories, `@` agent picker, agents from plugins | - |
| 2c | Team run: any number of agents on one message, one after the other, then one merged reply; `@teams agents=n` lets the model pick the team | - |
| 2d | Workflows: steps with their own agent, local or API model and MCP servers, run with `#name`; workflows page and my agents page | - |

## Next

| Slice | Goal | Main risk |
|---|---|---|
| 3 | Run the blind tool-calling test on `qwen3.5:4b` and `qwen3.5:9b`, with and without an agent, then set the default model and goose mode from the result | Small local models call tools badly |
| 4 | Browser control through a browser MCP server, with its own permission rules | A browser inside a container cannot see the user's own signed-in browser |
| 5 | Bundle the three fonts and finish the dark theme | None |
| 6 | Show and pick skills from plugins inside the chat menu by plugin | Many skills make the menu long |
