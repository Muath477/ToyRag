import re

from app import settings

SIZE_IN_NAME = re.compile(r"[:/_-]e?(?:(\d+)x)?(\d+(?:\.\d+)?)([bm])\b")
LAPTOP_MODELS = [
    {"name": "qwen2.5:3b", "use": "الأفضل بالأدوات على جهازك، خذه للوكلاء والـ MCP"},
    {"name": "qwen3.5:4b", "use": "محادثة عامة وعربي أوضح، أبطأ شوي"},
    {"name": "qwen2.5-coder:3b", "use": "للكود"},
    {"name": "qwen2.5:1.5b", "use": "الأسرع، للأسئلة القصيرة"},
]


def billions_in_name(model_name):
    match = SIZE_IN_NAME.search(model_name.lower())
    if match is None:
        return 0.0
    experts, size, unit = match.groups()
    billions = float(size) * int(experts or 1)
    if unit == "m":
        billions = billions / 1000
    return billions


def fits_laptop(model_name):
    return billions_in_name(model_name) <= settings.LOCAL_MAX_BILLIONS
