import os

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel

from app import settings
from app.api_keys import ApiKeyError, add_model, delete_provider, list_providers, remove_model
from app.local_catalog import read_local_catalog
from app.ollama_models import OllamaError, check_pull_name, read_ollama_state, stream_pull
from app.provider_catalog import fetch_catalog

settings_router = APIRouter()


class KeyForm(BaseModel):
    key: str = ""


class ModelForm(BaseModel):
    key: str = ""
    model: str


class PullForm(BaseModel):
    name: str


@settings_router.get("/settings")
def settings_page():
    return FileResponse(os.path.join(settings.WEB_FOLDER, "settings.html"))


@settings_router.get("/api/providers")
def get_providers():
    return list_providers(settings.API_KEYS_FILE)


@settings_router.post("/api/providers/{provider}/catalog")
async def get_catalog(provider: str, form: KeyForm):
    try:
        return await fetch_catalog(settings.API_KEYS_FILE, provider, form.key)
    except ApiKeyError as problem:
        raise HTTPException(status_code=400, detail=str(problem))


@settings_router.post("/api/providers/{provider}/models")
def post_model(provider: str, form: ModelForm):
    try:
        add_model(settings.API_KEYS_FILE, provider, form.key, form.model.strip())
    except ApiKeyError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"saved": f"{provider}/{form.model.strip()}"}


@settings_router.delete("/api/providers/{provider}/models/{model:path}")
def delete_model(provider: str, model: str):
    try:
        remove_model(settings.API_KEYS_FILE, provider, model)
    except ApiKeyError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"deleted": f"{provider}/{model}"}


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


@settings_router.get("/api/ollama/catalog")
def get_local_catalog():
    return read_local_catalog()


@settings_router.post("/api/ollama/pull")
def pull_model(form: PullForm):
    try:
        model_name = check_pull_name(form.name.strip())
    except OllamaError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    progress = stream_pull(settings.OLLAMA_URL, model_name)
    return StreamingResponse(progress, media_type="application/x-ndjson")
