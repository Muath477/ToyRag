import json
import os

BIGGEST_MANIFEST = 1024 * 1024


def read_json_file(file_path):
    try:
        if os.path.getsize(file_path) > BIGGEST_MANIFEST:
            return {}
        with open(file_path, encoding="utf-8-sig", errors="replace") as json_file:
            content = json.load(json_file)
        json.dumps(content, ensure_ascii=False).encode("utf-8")
    except (OSError, ValueError, RecursionError):
        return {}
    return content if isinstance(content, dict) else {}


def read_text_field(details, field_name):
    value = details.get(field_name)
    return value if isinstance(value, str) else ""
