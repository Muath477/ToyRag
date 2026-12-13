# 008 Workflows as JSON steps with a model and MCP servers per step

Status: accepted

## Context

The owner wants saved workflows that run on a local model or an API model, and wants to make his own agents and workflows from the app. A team run sends the same message to every agent, but a workflow needs order: each step builds on the one before it. Some steps fit a small local model and some need a stronger API model or a tool.

## Decision

A workflow is a JSON file with a name, a description and a list of steps. Each step names an agent, a model id (empty means the chat's model), a list of saved MCP server names and a short task. Built-in workflows live in `workflows/`, the user's in `data/workflows`. Starting a message with `#name` runs the steps one after the other, each in a new goose session with only its own MCP servers. A step gets its task, the previous step's answer and the message. The user's own agents are `.md` files in `data/agents` written from a form, in the same format as the built-in agents. Every model and server is checked before the first step runs.

## Consequences

- A workflow can mix models: a local model for light steps and an API model for a heavy one. An API step sends that step's input outside the machine.
- Each step starts clean, so the chain stays short and readable for a small model.
- Steps run one at a time, so a 3-step workflow takes about 3 replies of time.
- Built-in workflows use no MCP servers, since server names differ per machine; the user copies one and adds a server.
- Tool calls still show a permission card in every step.
- Untested on a real local model until slice 3.
