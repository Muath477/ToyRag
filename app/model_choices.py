import httpx


def models_from_ollama_tags(tags):
    local_models = []
    for model in tags.get("models", []):
        name = model["name"]
        model_choice = {"id": f"ollama/{name}", "provider": "ollama", "model": name}
        model_choice["where"] = "local"
        local_models.append(model_choice)
    return local_models


async def list_local_models(ollama_url):
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            response = await client.get(f"{ollama_url}/api/tags")
            response.raise_for_status()
    except httpx.HTTPError:
        return []
    return models_from_ollama_tags(response.json())


def list_api_models(api_models_text):
    api_models = []
    for entry in api_models_text.split(","):
        entry = entry.strip()
        if "/" not in entry:
            continue
        provider, model = entry.split("/", 1)
        api_models.append({"id": entry, "provider": provider, "model": model, "where": "api"})
    return api_models


async def list_all_models(ollama_url, api_models_text):
    local_models = await list_local_models(ollama_url)
    return local_models + list_api_models(api_models_text)


def find_model(models, model_id):
    for model in models:
        if model["id"] == model_id:
            return model
    return None
