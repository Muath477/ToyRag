# 009 Sticker laptop visual identity

Status: replaced by [011](011-local-hero-theme.md)

## Context

Toyrag is going public and needs one look that people remember and that explains the idea: a chat on your own laptop that you build up from pieces (skills, agents, plugins, MCP servers), like stickers on a laptop lid. The earlier wooden blocks identity felt like a toy shop, and a plain neutral UI looks like every other chat app.

## Decision

- Anything you can press is a sticker: a 2px ink border and a 4px 4px hard shadow, and it moves 2px when pressed.
- Each colour has one job: orange only for send and `/`, blue for local models and focus, green for allowed, done and tools, yellow for skill highlights with dark text, red for errors.
- Fonts are bundled in `web/fonts`: Lalezar for the logo, headings and buttons, Rubik for reading, IBM Plex Mono for commands.
- The logo is a chat bubble with a tail. Two toy-brick studs sit on top: blue for local models, yellow for skills, and together they draw an M. A white `/` sits inside, and the whole mark has a hard offset shadow like a sticker. Logo orange (#F2550A) is used only in the logo; the UI uses the darker orange (#C2410C) so white text passes contrast.
- The full guide lives in `docs/brand/`.

## Consequences

- Every colour pair used for text was checked against WCAG AA in light and dark themes. Green text on the raised light surface fails, so green is used for fills there, not text.
- New UI pieces must follow the colour roles, or the meaning of a colour gets diluted.
- Fonts load from the app itself, so the UI works offline.
