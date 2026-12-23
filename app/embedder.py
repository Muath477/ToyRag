import asyncio

import httpx

from app import settings

BATCH_SIZE = 16
EMBED_TIMEOUT_SECONDS = 120
QUESTION_SECONDS = 3
REFUSED_CODES = (400, 500)
QUERY_INSTRUCTION = "Instruct: Given a question, find passages that answer it\nQuery:"


class EmbedError(Exception):
    pass


class TextRefused(EmbedError):
    pass


class ModelMissing(EmbedError):
    pass


class EmbedTooSlow(EmbedError):
    pass


def write_query(question):
    return QUERY_INSTRUCTION + question


def check_answer(response):
    if response.status_code == 404:
        raise ModelMissing(f"Ollama does not have {settings.EMBED_MODEL}")
    if response.status_code in REFUSED_CODES:
        raise TextRefused(f"Ollama answered {response.status_code}")
    response.raise_for_status()


async def embed_batch(client, texts):
    body = {"model": settings.EMBED_MODEL, "input": texts, "dimensions": settings.EMBED_DIMENSIONS}
    response = await client.post(f"{settings.OLLAMA_URL}/api/embed", json=body)
    check_answer(response)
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
    except httpx.TimeoutException as problem:
        raise EmbedTooSlow("Ollama took too long") from problem
    except (httpx.HTTPError, httpx.InvalidURL, ValueError, KeyError, TypeError) as problem:
        raise EmbedError(str(problem)) from problem
    return vectors


async def embed_question(question):
    try:
        async with asyncio.timeout(QUESTION_SECONDS):
            vectors = await embed_texts([write_query(question)])
    except TimeoutError as problem:
        raise EmbedTooSlow("the question took too long") from problem
    return vectors[0]
