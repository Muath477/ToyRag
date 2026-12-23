import re

from app.provider_list import PROVIDERS

MODEL_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,99}$")
MAX_KEY_LENGTH = 400


class ApiKeyError(Exception):
    pass


def check_provider(provider):
    if provider not in PROVIDERS:
        raise ApiKeyError("هذي الشركة مو مدعومة")


def check_model_name(model):
    if not MODEL_NAME.match(model):
        raise ApiKeyError(f"اسم الموديل غلط: {model[:40]}")


def pick_key(saved_entry, key):
    key = key.strip() or saved_entry.get("key", "")
    if key == "" or len(key) > MAX_KEY_LENGTH or any(c.isspace() for c in key):
        raise ApiKeyError("المفتاح فاضي أو فيه مسافات")
    if not key.isascii():
        raise ApiKeyError("المفتاح حروف إنجليزية وأرقام بس. انسخه من موقع الشركة والصقه.")
    return key
