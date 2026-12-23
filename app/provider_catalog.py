import httpx

from app.api_keys import read_saved_keys
from app.provider_checks import ApiKeyError, check_provider, pick_key
from app.provider_list import PROVIDERS

CATALOG_TIMEOUT_SECONDS = 15
MAX_CATALOG_SIZE = 3000
NOT_CHAT_WORDS = ("embed", "tts", "whisper", "dall-e", "moderation", "transcribe", "rerank", "image")


def key_headers(key_style, key):
    if key_style == "anthropic":
        return {"x-api-key": key, "anthropic-version": "2023-06-01"}
    if key_style == "google":
        return {"x-goog-api-key": key}
    return {"Authorization": f"Bearer {key}"}


def raw_model_list(answer):
    if isinstance(answer, list):
        return answer
    if not isinstance(answer, dict):
        return []
    return answer.get("data") or answer.get("models") or []


def read_catalog_entry(item):
    if not isinstance(item, dict):
        return None
    model_id = str(item.get("id") or item.get("name") or "").removeprefix("models/")
    methods = item.get("supportedGenerationMethods")
    if model_id == "" or (methods is not None and "generateContent" not in methods):
        return None
    if any(word in model_id.lower() for word in NOT_CHAT_WORDS):
        return None
    name = item.get("display_name") or item.get("displayName") or model_id
    return {"id": model_id, "name": str(name), "created": item.get("created") or 0}


def read_catalog(answer):
    catalog = []
    seen_ids = set()
    for item in raw_model_list(answer)[:MAX_CATALOG_SIZE]:
        entry = read_catalog_entry(item)
        if entry is not None and entry["id"] not in seen_ids:
            seen_ids.add(entry["id"])
            catalog.append(entry)
    catalog.sort(key=lambda model: model["created"], reverse=True)
    return [{"id": model["id"], "name": model["name"]} for model in catalog]


def is_wrong_key(response):
    if response.status_code in (401, 403):
        return True
    return response.status_code == 400 and "api key" in response.text.lower()


def explain_catalog_problem(response):
    if is_wrong_key(response):
        return "الشركة رفضت المفتاح. تأكد إنه صحيح وما انتهى."
    return f"الشركة ردت بخطأ {response.status_code}. تقدر تكتب اسم الموديل بنفسك."


def catalog_headers(keys_file, provider, key):
    saved_entry = read_saved_keys(keys_file).get(provider)
    try:
        key = pick_key(saved_entry if isinstance(saved_entry, dict) else {}, key)
    except ApiKeyError:
        if provider == "openrouter":
            return {}
        raise
    return key_headers(PROVIDERS[provider]["key_style"], key)


async def fetch_catalog(keys_file, provider, key):
    check_provider(provider)
    details = PROVIDERS[provider]
    headers = catalog_headers(keys_file, provider, key)
    if not details["models_url"]:
        return []
    try:
        async with httpx.AsyncClient(timeout=CATALOG_TIMEOUT_SECONDS) as client:
            response = await client.get(details["models_url"], headers=headers)
    except httpx.HTTPError:
        raise ApiKeyError("ما قدرت أوصل للشركة. تأكد من النت، أو اكتب اسم الموديل بنفسك.")
    if response.status_code != 200:
        raise ApiKeyError(explain_catalog_problem(response))
    try:
        return read_catalog(response.json())
    except ValueError:
        raise ApiKeyError("رد الشركة مو مفهوم. اكتب اسم الموديل بنفسك.")
