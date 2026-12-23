# 003 Run everything with Docker Compose next to Ollama

Status: accepted

Update: there are three services now, with a Playwright browser. Ollama no longer publishes port 11434, so it does not clash with an Ollama already on Windows, and Toyrag waits until it answers.

## Context

The owner asked for the platform to run inside Docker. The laptop runs Windows 11.

## Decision

Two services in one `docker-compose.yml`: `toyrag` (the app and goose) and `ollama` (local models, stored in a named volume). Ports are bound to 127.0.0.1. Uploaded plugins live in a named volume; `./workspace` is the only host folder the agent sees.

## Consequences

- One command starts the platform on any machine with Docker.
- Ollama runs on the CPU; the 2 GB MX450 is too small to help much and GPU setup is left out.
- Full computer and browser control from inside a container is limited; slice 2 has to decide how far it reaches.
