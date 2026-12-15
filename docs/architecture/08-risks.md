# 8. Risks (pre-mortem)

Imagine it is March 2027 and the work failed. These are the most likely reasons, with what stops each one.

| # | How it failed | Likelihood | Impact | What stops it |
|---|---|---|---|---|
| 1 | Two interfaces live side by side for months; every feature is built twice | High | High | A page counts as moved only when the old files are deleted in the same change; chat page has a fixed slot (P6) |
| 2 | Embedding on the laptop CPU is too slow, so big files take forever | Medium | High | Gate in R3; EmbeddingGemma fallback; index in the background in batches |
| 3 | The embed model pushes the chat model out of memory, so every message reloads the 4B model | Medium | High | Set `OLLAMA_MAX_LOADED_MODELS` and `keep_alive`; measure first-token time in R10 |
| 4 | Sources fill the 16K context and the reply is cut or the engine refuses | Medium | High | Hard 2,000-token budget on local models; error text already exists for a full context |
| 5 | The small model ignores sources or invents `[n]` marks | High | Medium | Chips show every source given; citation check drops invented numbers; graded in the golden set |
| 6 | Arabic PDFs come out with letters in the wrong order, so search finds nothing | Medium | High | Flag the source as a problem in K3; test with the owner's own Arabic PDFs early |
| 7 | One user sees another user's chats or files | Low after P0 | Very high | P0 first; two-user test on every route and on search, on every commit |
| 8 | A document tells the agent to run a command | Medium | High | Sources marked as data; permission cards stay on; the card says sources were read |
| 9 | sqlite-vec does not load on Windows without Docker, or a later Python drops extension loading | Low | Medium | R1 spike first; LanceDB is the fallback store (ADR 015) |
| 10 | Sources go to an API provider without the user knowing | Medium | High | Off by default; the chip row names the provider when it is on |
| 11 | React code grows past what the owner can review | Medium | Medium | Same code rules for `frontend/`; simple types only; one file per page |
| 12 | Recall looks good on the golden set but not in real use | Medium | Medium | The set is written from his own files and chats, with follow-ups and unanswerable questions; review it each release |
