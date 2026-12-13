# 007 Team run with one agent at a time and a merge pass

Status: accepted

## Context

The owner wants to give one message to several agents and get their work together. The laptop has 16 GB of RAM and a 2 GB GPU, so a local model can serve one request at a time without slowing to a crawl. Each agent's prompt is its own role, so the agents should not share one goose session.

## Decision

The `@` menu lets the user pick any number of agents, or the user starts the message with `@teams agents=n` and the model picks n agents from the list in a short goose session whose text the user does not see. Picked agents count toward n, and agents that share the most words with the message fill any gap. With two or more, the app runs each agent in a new goose session, one after the other, with the same chat history and message. Each answer streams under a title with the agent's name. A last goose session gets the request and every answer and writes one merged reply. The chat saves the message as `@a @b text` and the whole reply. The next message opens a new session that gets the history.

## Consequences

- No parallel runs, so memory stays as it is for one agent, and a team of n agents takes about n + 1 replies of time.
- Each agent starts clean, so one agent's role does not leak into the next.
- There is no cap, at the owner's choice. A big team means a long wait and a long merge prompt that a small model may cut or lose details from.
- Tool calls still show a permission card in every agent's session.
- Picking the team costs one more model call that reads about 11,000 characters of agent names and descriptions.
- Untested on a real local model until slice 3.
