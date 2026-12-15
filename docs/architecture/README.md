# Architecture plan: React interface, backend and RAG

Written on 15 December 2026, before any code. Every decision here is **proposed** until the owner accepts it.

## Summary

Toyrag keeps its FastAPI backend and gets a real local RAG system first, then moves its interface to React page by page. The RAG system indexes files, chats, memories and the user's library into one SQLite file per install (`knowledge.db`), using Qwen3-Embedding-0.6B through Ollama for meaning, FTS5 with Arabic normalization for exact words, and Reciprocal Rank Fusion to merge them. The best chunks go into the prompt as numbered sources, and the reply shows them as chips the user can open. A golden set of 60 questions measures every step. Before any of this, chats get an owner, because today any signed-in user can read every chat.

## ملخص بالعربي

- **الباك يبقى FastAPI.** كل شي يشغّل Toyrag مكتوب بـ Python، و React ما يحتاج باك جديد، يحتاج عقد API واضح، و FastAPI يطلعه تلقائياً.
- **الـ RAG الجديد محلي بالكامل:** تقطيع ذكي للملفات والمحادثات، تطبيع للعربي (الهمزات والتاء المربوطة والتشكيل)، بحث بالمعنى بـ Qwen3-Embedding-0.6B عن طريق Ollama، وبحث بالكلمات بـ FTS5، ودمج الاثنين. النتيجة مصادر مرقّمة في الرد تقدر تفتحها.
- **أول خطوة إصلاح أمني:** المحادثات اليوم ما هي مربوطة بالحساب، وأي مستخدم مسجّل يقدر يقرأ محادثات غيره.
- **الواجهة تنتقل لـ React صفحة صفحة**، وكل صفحة تنتقل تنحذف نسختها القديمة بنفس الخطوة، وصفحة المحادثة آخر وحدة.
- **ما فيه شي يعتبر خالص إلا بالأرقام:** 60 سؤال من ملفاتك ومحادثاتك، والهدف إن الإجابة الصح تطلع في أول 6 نتائج بنسبة 85% على الأقل.

## Documents

| File | What it holds |
|---|---|
| [01-current-state.md](01-current-state.md) | What exists today, read from the code, and its 10 weaknesses |
| [02-requirements.md](02-requirements.md) | Use cases, constraints, quality scenarios and the size estimate |
| [03-rag-design.md](03-rag-design.md) | The RAG system: diagrams, chunking, Arabic normalization, model, store, data model, search, citations, ingestion, isolation |
| [04-rag-evaluation.md](04-rag-evaluation.md) | The golden set, metrics, targets and the decisions they make |
| [05-backend-and-api.md](05-backend-and-api.md) | Why FastAPI stays, and the REST and WebSocket contract for React |
| [06-react-frontend.md](06-react-frontend.md) | The React stack, folders, chat page, knowledge screens and code rules |
| [07-migration-and-plan.md](07-migration-and-plan.md) | How to move without breaking the app, and the phased task list |
| [08-risks.md](08-risks.md) | Pre-mortem: how this could fail and what stops it |
| [sources.md](sources.md) | Every outside fact and where it came from |

ADRs 013 to 019 in [../adr/](../adr/README.md) hold the decisions.

## Trade-offs

| Choice | Rejected | Cost accepted |
|---|---|---|
| Keep FastAPI | Litestar, Django, Node rewrite | One Python process does chat, indexing and WhatsApp |
| React + Vite, client-side only | Next.js, server rendering, Vue, Svelte | A Node build step |
| sqlite-vec + FTS5 in SQLite | LanceDB, Qdrant, Chroma, pgvector | Brute-force KNN, fine to about 200,000 chunks |
| Qwen3-Embedding-0.6B in Ollama | EmbeddingGemma, bge-m3, larger Qwen | About 0.6B more in memory; CPU speed checked by a gate |
| Retrieve before the engine | Model calls a search tool | Tokens spent on every message; capped by a budget |
| No reranker at first | Qwen3-Reranker in a llama.cpp container | Ranking may be weaker until measured |
| Strangler move to React | Big-bang rewrite | Two interfaces for a while, ended page by page |

## Revisit when

| Trigger | Look again at |
|---|---|
| Index > 200,000 chunks or KNN > 150 ms at p95 | ANN index or LanceDB |
| Embedding < 5 chunks per second on the laptop | EmbeddingGemma |
| Recall@20 ≥ 0.92 but Recall@6 < 0.85 | Reranker |
| A chat slows down while files are indexing | Worker in its own process |
| Most chats use API models | MCP `search_knowledge` tool |
| SQLite ships `vec1` in a Python release | Moving off the sqlite-vec extension |
| A second person starts working on the code | Stricter TypeScript and API versioning |
