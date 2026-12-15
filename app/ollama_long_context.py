import httpx

from app import settings

LONG_CONTEXT = 65536
LONG_CONTEXT_TAG = "-hermes"
CREATE_TIMEOUT_SECONDS = 120


class LongContextError(Exception):
    pass


def is_long_context_name(model_name):
    return model_name.endswith(LONG_CONTEXT_TAG)


def long_context_name(model_name):
    if is_long_context_name(model_name):
        return model_name
    base_name, _, tag = model_name.partition(":")
    return f"{base_name}:{tag or 'latest'}{LONG_CONTEXT_TAG}"


async def make_long_context_model(model_name):
    long_name = long_context_name(model_name)
    parameters = {"num_ctx": LONG_CONTEXT}
    request = {"model": long_name, "from": model_name, "parameters": parameters, "stream": False}
    try:
        async with httpx.AsyncClient(timeout=CREATE_TIMEOUT_SECONDS) as client:
            response = await client.post(f"{settings.OLLAMA_URL}/api/create", json=request)
            response.raise_for_status()
    except (httpx.HTTPError, httpx.InvalidURL):
        raise LongContextError("ما قدرت أجهّز نسخة 64K من الموديل في Ollama")
    return long_name
