# 021 The first account is the owner

Status: accepted

## Context

Chats, memory and knowledge files belong to one account (ADR 018). WhatsApp, API keys, MCP servers, plugins and the engine do not: there is one copy for the whole machine. An audit with two accounts showed that the second one could read and send the first one's WhatsApp messages, delete its API keys, and add an MCP server that runs a command.

## Options

| Option | For | Against |
|---|---|---|
| A copy of everything for each account | Full separation | Moves every store, and runs a WhatsApp process for each account |
| An admin page with roles | Flexible | A lot of code and choices for a laptop with one or two people |
| The first account is the owner | One rule, no new page | The owner cannot hand the role to someone else in the app |

## Decision

The first registered account is the owner. With login on, other accounts get 403 with «هذا الإعداد لصاحب الجهاز بس.» for:

- everything under `/api/whatsapp`
- any change to MCP servers, plugins, API companies and the engine, and model downloads
- reading the MCP server list, because it holds server addresses and tokens

One middleware checks this for all routes, so a new route under these addresses is covered without extra code.

## Consequences

- The person who sets up the laptop has to register before anyone else.
- Other accounts chat with the models the owner added, and their API messages use the owner's key.
- Their chats run goose with `goose-guest-config.yaml`, which has no developer tools, and with no MCP servers. A tool runs on the laptop itself, so an "always allow" the owner saved earlier would otherwise work for them too.
- Agents and workflows are still shared by all accounts. The rule does not cover them.
- With `TOYRAG_LOGIN=off` there are no accounts, so the rule does not apply.
- This protects accounts inside the app. Someone who can open the Docker data on the laptop can still read it.
