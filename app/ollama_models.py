import json
import re

import httpx

from app.laptop_models import LAPTOP_MODELS, fits_laptop
from app.model_choices import OLLAMA_TIMEOUT_SECONDS, models_from_ollama_tags

PULL_NAME = re.compile(r"^[a-z0-9][a-z0-9._:/-]{0,99}$")


class OllamaError(Exception):
    pass


async def read_ollama_state(ollama_url):
    try:
        async with httpx.AsyncClient(timeout=OLLAMA_TIMEOUT_SECONDS) as client:
            response = await client.get(f"{ollama_url}/api/tags")
            response.raise_for_status()
            tags = response.json()
    except (httpx.HTTPError, httpx.InvalidURL, ValueError):
        return {"running": False, "models": [], "suggested": LAPTOP_MODELS}
    models = []
    for model in models_from_ollama_tags(tags):
        models.append({"name": model["model"], "fits": fits_laptop(model["model"])})
    return {"running": True, "models": models, "suggested": LAPTOP_MODELS}


def check_pull_name(model_name):
    if not PULL_NAME.match(model_name):
        raise OllamaError("اسم الموديل غلط")
    if not fits_laptop(model_name):
        raise OllamaError("هذا الموديل أكبر من اللي يتحمله جهازك. اختر واحد من المقترحة.")
    return model_name


def make_progress_line(progress):
    shown = {"status": str(progress.get("status", ""))}
    for field in ("total", "completed"):
        if isinstance(progress.get(field), int):
            shown[field] = progress[field]
    if progress.get("error"):
        shown["error"] = str(progress["error"])
    return json.dumps(shown) + "\n"


async def stream_pull(ollama_url, model_name):
    timeout = httpx.Timeout(OLLAMA_TIMEOUT_SECONDS, read=None)
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            request = {"model": model_name, "stream": True}
            async with client.stream("POST", f"{ollama_url}/api/pull", json=request) as response:
                async for line in response.aiter_lines():
                    if line.strip():
                        yield make_progress_line(json.loads(line))
    except (httpx.HTTPError, httpx.InvalidURL, ValueError):
        yield json.dumps({"status": "", "error": "ما قدرت أوصل لـ Ollama"}) + "\n"
