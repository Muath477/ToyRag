import json
import os
import threading

save_lock = threading.Lock()


def write_private_file(file_path, content, mode):
    file_handle = os.open(file_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, mode)
    with os.fdopen(file_handle, "wb") as saved_file:
        saved_file.write(content)
        saved_file.flush()
        os.fsync(saved_file.fileno())


def remove_leftover(file_path):
    if os.path.exists(file_path):
        os.remove(file_path)


def save_text(path, text, mode=0o600):
    content = text.encode("utf-8")
    unfinished_path = path + ".tmp"
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with save_lock:
        remove_leftover(unfinished_path)
        try:
            write_private_file(unfinished_path, content, mode)
            os.replace(unfinished_path, path)
        finally:
            remove_leftover(unfinished_path)


def save_json(path, data, mode=0o600):
    save_text(path, json.dumps(data, ensure_ascii=False, indent=2), mode)
