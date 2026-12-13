import json
import os
import secrets
import threading

from app import settings

REPORT_LIMIT = 300
store_lock = threading.Lock()
DEFAULT_SETTINGS = {
    "enabled": False,
    "model": "",
    "chat_model": "",
    "start_hour": 22,
    "end_hour": 7,
    "utc_offset_minutes": 180,
    "say_it_is_automatic": True,
    "automatic_note": "(رد آلي)",
    "instructions": "",
    "style_notes": "",
    "style_examples": [],
}


def store_path(file_name):
    return os.path.join(settings.WHATSAPP_FOLDER, file_name)


def read_json_file(file_name, default):
    path = store_path(file_name)
    if not os.path.isfile(path):
        return default
    with open(path, encoding="utf-8") as saved_file:
        try:
            return json.load(saved_file)
        except ValueError:
            return default


def write_json_file(file_name, value):
    os.makedirs(settings.WHATSAPP_FOLDER, exist_ok=True)
    path = store_path(file_name)
    with open(path + ".tmp", "w", encoding="utf-8") as saved_file:
        json.dump(value, saved_file, ensure_ascii=False, indent=2)
    os.replace(path + ".tmp", path)


def load_whatsapp_settings():
    saved = read_json_file("settings.json", {})
    if not isinstance(saved, dict):
        saved = {}
    return {**DEFAULT_SETTINGS, **saved}


def save_whatsapp_settings(changes):
    with store_lock:
        current = load_whatsapp_settings()
        current.update(changes)
        write_json_file("settings.json", current)
    return current


def load_report():
    report = read_json_file("report.json", [])
    return report if isinstance(report, list) else []


def add_report_entry(entry):
    with store_lock:
        report = load_report()
        report.insert(0, entry)
        write_json_file("report.json", report[:REPORT_LIMIT])


def load_answered_times():
    answered = read_json_file("answered.json", {})
    return answered if isinstance(answered, dict) else {}


def save_answered_time(chat_id, message_time):
    with store_lock:
        answered = load_answered_times()
        answered[chat_id] = message_time
        write_json_file("answered.json", answered)


def remember_chat_model(model_id):
    if load_whatsapp_settings()["chat_model"] != model_id:
        save_whatsapp_settings({"chat_model": model_id})


def load_mcp_token():
    with store_lock:
        token = read_json_file("mcp_token.json", "")
        if not isinstance(token, str) or len(token) < 20:
            token = secrets.token_urlsafe(24)
            write_json_file("mcp_token.json", token)
    return token
