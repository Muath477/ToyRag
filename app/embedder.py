import httpx

from app import settings

BATCH_SIZE = 16
EMBED_TIMEOUT_SECONDS = 120
QUERY_INSTRUCTION = "Instruct: Given a question, find passages that answer it\nQuery:"


class EmbedError(Exception):
    pass


def write_query(question):
    return QUERY_INSTRUCTION + question


async def embed_batch(client, texts):
    body = {"model": settings.EMBED_MODEL, "input": texts, "dimensions": settings.EMBED_DIMENSIONS}
    response = await client.post(f"{settings.OLLAMA_URL}/api/embed", json=body)
    response.raise_for_status()
    vectors = response.json()["embeddings"]
    if len(vectors) != len(texts) or any(len(v) != settings.EMBED_DIMENSIONS for v in vectors):
        raise EmbedError("Ollama returned vectors of the wrong size")
    return vectors


async def embed_texts(texts):
    vectors = []
    try:
        async with httpx.AsyncClient(timeout=EMBED_TIMEOUT_SECONDS) as client:
            for start in range(0, len(texts), BATCH_SIZE):
                vectors += await embed_batch(client, texts[start:start + BATCH_SIZE])
    except (httpx.HTTPError, httpx.InvalidURL, ValueError, KeyError, TypeError) as problem:
        raise EmbedError(str(problem)) from problem
    return vectors


async def embed_question(question):
    vectors = await embed_texts([write_query(question)])
    return vectors[0]
