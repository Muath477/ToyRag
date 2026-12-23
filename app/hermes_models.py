import os

from app import settings
from app.api_keys import read_provider_key
from app.ollama_long_context import LONG_CONTEXT, make_long_context_model
from app.provider_list import PROVIDERS


def provider_base_url(provider):
    details = PROVIDERS[provider]
    if details["chat_url"]:
        return details["chat_url"].removesuffix("/chat/completions")
    base_url = details["models_url"].split("/models")[0]
    return f"{base_url}/openai" if provider == "google" else base_url


def provider_key(provider):
    saved_key = read_provider_key(settings.API_KEYS_FILE, provider)
    key_name = PROVIDERS[provider]["key_name"]
    return saved_key.get(key_name) or os.environ.get(key_name, "")


def api_model_settings(model):
    return {
        "default": model["model"],
        "provider": "custom",
        "base_url": provider_base_url(model["provider"]),
        "api_key": provider_key(model["provider"]),
    }


async def local_model_settings(model):
    return {
        "default": await make_long_context_model(model["model"]),
        "provider": "custom",
        "base_url": f"{settings.OLLAMA_URL}/v1",
        "api_key": "ollama",
        "context_length": LONG_CONTEXT,
    }


async def hermes_model_settings(model):
    if model["provider"] == "ollama":
        return await local_model_settings(model)
    if model["provider"] not in PROVIDERS:
        raise ValueError("هذي الشركة ما تشتغل مع Hermes. ارجع لـ goose من الإعدادات.")
    return api_model_settings(model)
