import json
import os

from app import settings
from app.provider_list import PROVIDERS

CONTEXT_GUESS = 128000


def make_provider_file(provider, model):
    details = PROVIDERS[provider]
    return {
        "name": provider,
        "engine": "openai",
        "display_name": details["label"],
        "api_key_env": details["key_name"],
        "base_url": details["chat_url"],
        "models": [{"name": model, "context_limit": CONTEXT_GUESS}],
        "supports_streaming": True,
        "requires_auth": True,
    }


def write_custom_provider(provider, model):
    if provider not in PROVIDERS or not PROVIDERS[provider]["chat_url"]:
        return
    os.makedirs(settings.GOOSE_PROVIDERS_FOLDER, exist_ok=True)
    provider_path = os.path.join(settings.GOOSE_PROVIDERS_FOLDER, f"{provider}.json")
    with open(provider_path, "w", encoding="utf-8") as provider_file:
        json.dump(make_provider_file(provider, model), provider_file, indent=2)
