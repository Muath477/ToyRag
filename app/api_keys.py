import json
import threading

from app.provider_checks import ApiKeyError, check_model_name, check_provider, pick_key
from app.provider_list import PROVIDERS
from app.save_json import save_json

MAX_MODELS = 50
KEYS_LOCK = threading.Lock()


def read_saved_keys(keys_file):
    try:
        with open(keys_file, encoding="utf-8") as saved_file:
            saved = json.load(saved_file)
    except (OSError, json.JSONDecodeError):
        return {}
    if not isinstance(saved, dict):
        return {}
    return saved


def write_saved_keys(keys_file, saved):
    try:
        save_json(keys_file, saved)
    except OSError:
        raise ApiKeyError("ما قدرت أحفظ. تأكد إن المساحة في جهازك تكفي وجرّب مرة ثانية.")


def add_model(keys_file, provider, key, model):
    check_provider(provider)
    check_model_name(model)
    with KEYS_LOCK:
        saved = read_saved_keys(keys_file)
        saved_entry = saved.get(provider) if isinstance(saved.get(provider), dict) else {}
        model_names = [name for name in saved_entry.get("models", []) if name != model]
        if len(model_names) >= MAX_MODELS:
            raise ApiKeyError("الموديلات كثيرة، الحد 50")
        saved[provider] = {"key": pick_key(saved_entry, key), "models": model_names + [model]}
        write_saved_keys(keys_file, saved)


def remove_model(keys_file, provider, model):
    check_provider(provider)
    with KEYS_LOCK:
        saved = read_saved_keys(keys_file)
        saved_entry = saved.get(provider)
        if isinstance(saved_entry, dict):
            saved_entry["models"] = [name for name in saved_entry.get("models", []) if name != model]
            write_saved_keys(keys_file, saved)


def delete_provider(keys_file, provider):
    check_provider(provider)
    with KEYS_LOCK:
        saved = read_saved_keys(keys_file)
        saved.pop(provider, None)
        write_saved_keys(keys_file, saved)


def describe_provider(provider, saved_entry):
    details = PROVIDERS[provider]
    key = saved_entry.get("key", "")
    return {
        "id": provider,
        "label": details["label"],
        "popular": details["popular"],
        "icon": f"/static/brand/providers/{provider}.svg",
        "saved": key != "",
        "keyEnd": key[-4:] if len(key) > 8 else "",
        "models": saved_entry.get("models", []),
    }


def list_providers(keys_file):
    saved = read_saved_keys(keys_file)
    providers = []
    for provider in PROVIDERS:
        saved_entry = saved.get(provider)
        if not isinstance(saved_entry, dict):
            saved_entry = {}
        providers.append(describe_provider(provider, saved_entry))
    return providers


def saved_api_models_text(keys_file):
    entries = []
    for provider in list_providers(keys_file):
        if provider["saved"]:
            entries += [f"{provider['id']}/{model}" for model in provider["models"]]
    return ",".join(entries)


def read_provider_key(keys_file, provider):
    saved_entry = read_saved_keys(keys_file).get(provider)
    if provider not in PROVIDERS or not isinstance(saved_entry, dict) or not saved_entry.get("key"):
        return {}
    return {PROVIDERS[provider]["key_name"]: saved_entry["key"]}
