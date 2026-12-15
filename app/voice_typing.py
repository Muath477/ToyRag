import httpx

from app import settings
from app.api_keys import read_saved_keys
from app.provider_list import PROVIDERS

TRANSCRIBE_SECONDS = 90
MAX_VOICE_BYTES = 25 * 1024 * 1024
TRANSCRIBERS = (
    ("groq", "whisper-large-v3-turbo"),
    ("openai", "whisper-1"),
)
VOICE_PROBLEMS = (httpx.HTTPError, httpx.InvalidURL, ValueError, KeyError, TypeError)


class VoiceError(Exception):
    pass


def transcribe_url(provider):
    return PROVIDERS[provider]["models_url"].replace("/models", "/audio/transcriptions")


def pick_transcriber(keys_file):
    saved = read_saved_keys(keys_file)
    for provider, model in TRANSCRIBERS:
        entry = saved.get(provider)
        if isinstance(entry, dict) and entry.get("key"):
            return provider, model, entry["key"]
    raise VoiceError("التفريغ يحتاج مفتاح Groq أو OpenAI. ضيفه من الإعدادات.")


async def send_to_transcriber(provider, model, key, audio_name, audio_bytes):
    files = {"file": (audio_name, audio_bytes), "model": (None, model)}
    headers = {"Authorization": f"Bearer {key}"}
    async with httpx.AsyncClient(timeout=TRANSCRIBE_SECONDS) as client:
        answer = await client.post(transcribe_url(provider), headers=headers, files=files)
    answer.raise_for_status()
    return str(answer.json()["text"]).strip()


async def voice_to_text(audio_name, audio_bytes):
    if not audio_bytes:
        raise VoiceError("التسجيل فاضي")
    if len(audio_bytes) > MAX_VOICE_BYTES:
        raise VoiceError("التسجيل أطول من اللازم")
    provider, model, key = pick_transcriber(settings.API_KEYS_FILE)
    try:
        return await send_to_transcriber(provider, model, key, audio_name, audio_bytes)
    except VOICE_PROBLEMS as problem:
        raise VoiceError(f"ما قدرت أفرّغ الصوت: {problem}")
