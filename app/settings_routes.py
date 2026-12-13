import os

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel

from app import settings
from app.api_keys import ApiKeyError, delete_provider, list_providers, save_provider
from app.ollama_models import OllamaError, check_pull_name, read_ollama_state, stream_pull

settings_router = APIRouter()


class ProviderForm(BaseModel):
    key: str = ""
    models: str = ""


class PullForm(BaseModel):
    name: str


@settings_router.get("/settings")
def settings_page():
    return FileResponse(os.path.join(settings.WEB_FOLDER, "settings.html"))


@settings_router.get("/api/providers")
def get_providers():
    return list_providers(settings.API_KEYS_FILE)


@settings_router.put("/api/providers/{provider}")
def put_provider(provider: str, form: ProviderForm):
    try:
        save_provider(settings.API_KEYS_FILE, provider, form.key, form.models)
    except ApiKeyError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"saved": provider}


@settings_router.delete("/api/providers/{provider}")
def remove_provider(provider: str):
    try:
        delete_provider(settings.API_KEYS_FILE, provider)
    except ApiKeyError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"deleted": provider}


@settings_router.get("/api/ollama")
async def get_ollama_state():
    return await read_ollama_state(settings.OLLAMA_URL)


@settings_router.post("/api/ollama/pull")
def pull_model(form: PullForm):
    try:
        model_name = check_pull_name(form.name.strip())
    except OllamaError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    progress = stream_pull(settings.OLLAMA_URL, model_name)
    return StreamingResponse(progress, media_type="application/x-ndjson")
