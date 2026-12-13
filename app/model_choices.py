import httpx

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
        if name == "":
            continue
        model_choice = {"id": f"ollama/{name}", "provider": "ollama", "model": name}
        model_choice["where"] = "local"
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
        if provider == "" or model == "":
            continue
        model_id = f"{provider}/{model}"
        api_models.append({"id": model_id, "provider": provider, "model": model, "where": "api"})
    return api_models


async def list_all_models(ollama_url, api_models_text):
    local_models = await list_local_models(ollama_url)
    return local_models + list_api_models(api_models_text)


def find_model(models, model_id):
    for model in models:
        if model["id"] == model_id:
            return model
    return None
