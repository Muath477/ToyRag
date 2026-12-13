# 006 Agents as plugin-style agent files picked with @

Status: accepted

## Context

Small local models lose focus with long, general prompts and many tools. The owner wants a large set of ready agents that help the local model, and his plugins already ship agents as `.md` files.

## Decision

An agent is a `.md` file with `name`, `description` and `tools` in its header and a short prompt as its body, the same format plugins use for their agents. Built-in agents live in `agents/<category>/`. Agents inside a plugin's `agents/` folder load as `plugin:agent`. The user picks an agent with `@`; its prompt and tool rule go before the message, and the choice stays until the user removes it. The model picker does not change with the agent.

## Consequences

- One format for built-in and plugin agents, and each agent is one file to read or edit.
- Each built-in prompt stays under 1,200 characters, and a test checks it.
- The tool list guides the model but does not block tools; the permission card is still the real gate.
- The 200 agents are untested on a real local model until slice 3.
