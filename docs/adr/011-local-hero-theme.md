# 011 local-hero theme and laptop-sized models

Status: accepted

## Context

The sticker look made Toyrag feel unlike Claude or ChatGPT: thick borders, hard shadows, and no clear place for API keys. local-hero, an earlier project with the same idea, already had a calm chat layout and a theme people liked. Its tests on the same laptop (i7-11370H, 16 GB RAM, MX450 with 2 GB) showed that 7B models take minutes per answer on the CPU, while 1.5B to 4B models answer in seconds.

## Decision

- Use local-hero's colours: navy background, white or dark panels, and crimson `#E23744` for the brand, the send button and the current chat. Dark is the default theme.
- Copy its layout: sidebar with the logo, a new chat button, the chat list with dots, and settings with the theme button at the bottom. An empty chat shows the logo, a serif greeting and the message box in the middle, over a soft crimson glow.
- Buttons are pills, cards have 1px borders and round corners, and the user message sits in a soft bubble while the answer reads as plain text.
- The logo keeps the Toyrag shape, a chat bubble with two studs, in navy and crimson.
- Filled buttons use `#D42F3C` so white text passes AA. Crimson text in dark mode uses `#F26570`.
- Local models bigger than 4.5B are marked as heavy in the chat menu. They can still be pulled and picked. (They were hidden and refused at first.) The settings page suggests `qwen2.5:3b`, `qwen3.5:4b`, `qwen2.5-coder:3b` and `qwen2.5:1.5b`.
- Local models get a 16384-token context, through `GOOSE_INPUT_LIMIT` for goose and `OLLAMA_CONTEXT_LENGTH` for Ollama.

## Consequences

- The brand book from ADR 009 stays as history; the app no longer follows it.
- Someone with a stronger machine raises `TOYRAG_LOCAL_MAX_BILLIONS` to remove the heavy mark from bigger models.
