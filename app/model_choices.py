import httpx

from app import settings
from app.api_keys import saved_api_models_text
from app.laptop_models import fits_laptop
from app.ollama_kinds import is_embedding_name
from app.ollama_long_context import is_long_context_name

OLLAMA_TIMEOUT_SECONDS = 5


def ollama_model_name(model):
    if not isinstance(model, dict):
        return ""
    return model.get("name") or ""


def models_from_ollama_tags(tags):
    local_models = []
    if not isinstance(tags, dict):
        return local_models
    for model in tags.get("models") or []:
        name = ollama_model_name(model)
        if name == "" or is_long_context_name(name) or is_embedding_name(name):
            continue
        model_choice = {"id": f"ollama/{name}", "provider": "ollama", "model": name}
        model_choice["where"] = "local"
        model_choice["heavy"] = not fits_laptop(name)
        local_models.append(model_choice)
    return local_models


async def list_local_models(ollama_url):
    try:
        async with httpx.AsyncClient(timeout=OLLAMA_TIMEOUT_SECONDS) as client:
            response = await client.get(f"{ollama_url}/api/tags")
            response.raise_for_status()
            tags = response.json()
    except (httpx.HTTPError, httpx.InvalidURL, ValueError):
        return []
    return models_from_ollama_tags(tags)


def list_api_models(api_models_text):
    api_models = []
    for entry in api_models_text.split(","):
        if "/" not in entry:
            continue
        provider, model = entry.split("/", 1)
        provider = provider.strip()
        model = model.strip()
        model_id = f"{provider}/{model}"
        if provider == "" or model == "" or find_model(api_models, model_id):
            continue
        api_models.append({"id": model_id, "provider": provider, "model": model, "where": "api"})
    return api_models


async def list_all_models(ollama_url, api_models_text):
    local_models = await list_local_models(ollama_url)
    return local_models + list_api_models(api_models_text)


async def list_chat_models():
    saved_models_text = saved_api_models_text(settings.API_KEYS_FILE)
    return await list_all_models(settings.OLLAMA_URL, f"{settings.API_MODELS},{saved_models_text}")


def find_model(models, model_id):
    for model in models:
        if model["id"] == model_id:
            return model
    return None
