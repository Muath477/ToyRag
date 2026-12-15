# 012 Hermes as a second engine beside goose

Status: accepted

## Context

goose is light and runs small local models with a 16K context. Hermes Agent from Nous Research is stronger with tools, skills and memory, is MIT licensed, and speaks the same ACP protocol over stdio through `hermes-acp`. Each device is different, so the person should pick the engine that fits their own machine.

Hermes refuses any model that reads less than 64K tokens. It also installs missing Python packages by itself while it runs, and by default its terminal tool runs commands it thinks are safe without asking.

## Decision

- Settings has an engine panel with two choices, goose and Hermes. The choice is saved in `engine.json` in the data folder and applies to every chat from the next message.
- Hermes runs through `TOYRAG_HERMES_COMMAND` (`hermes-acp`) with its own `HERMES_HOME` per model under `data/hermes`, where Toyrag writes `config.yaml`.
- API models reach Hermes through each provider's OpenAI-compatible address and the key saved in Toyrag.
- A local model gets a copy in Ollama named `<model>-hermes` with `num_ctx` 65536. The copy shares the same weights and is hidden from the model menu.
- Toyrag writes `approvals.mode: manual` and `security.allow_lazy_installs: false`, and the Docker image also sets `HERMES_DISABLE_LAZY_INSTALLS=1`.
- The Docker image installs `hermes-agent[acp]` 0.19.0 in its own Python 3.13 under `/opt/hermes`, because Hermes does not run on Python 3.14 yet.

## Consequences

- Hermes asks before it writes or edits a file and before a command it marks as dangerous. A command it thinks is safe, such as `echo hi > note.txt`, runs without a card. goose in `approve` mode asks for every tool, so goose stays the default.
- A local model with a 64K context needs more memory. On a 16 GB laptop Hermes fits a small model such as `qwen2.5:3b` and runs slower than goose; with an API model it is quicker.
- When it does not know a model's context, Hermes may read public model lists from the internet. It sends model names only, not chat messages.
- The Docker image grows by about 400 MB.
