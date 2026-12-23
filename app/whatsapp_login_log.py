import json
import os
import threading

from app import settings

LOGIN_WORDS = (b"qrCodeData", b"Connection opened", b"Connection closed")
NEW_LOG = {
    "path": "", "position": 0, "connected": False, "code": "",
    "opened": False, "dropped": False, "socket_is_old": False, "logged_out": False,
}
login_log = dict(NEW_LOG)
login_log_lock = threading.Lock()


def login_log_path():
    return os.path.join(settings.WHATSAPP_FOLDER, "wa-logs.txt")


def note_closed(text):
    login_log.update(connected=False, dropped=True)
    if "logged" in text.casefold():
        login_log.update(logged_out=True, code="")


def note_log_line(line):
    try:
        entry = json.loads(line)
    except ValueError:
        return
    text = str(entry.get("msg", ""))
    if entry.get("qrCodeData"):
        login_log.update(connected=False, code=entry["qrCodeData"], logged_out=False)
    elif text.startswith("Connection opened"):
        old_socket = login_log["dropped"]
        login_log.update(connected=True, code="", opened=True, logged_out=False, socket_is_old=old_socket)
    elif text.startswith("Connection closed"):
        note_closed(text)


def read_new_lines(path):
    if login_log["path"] != path or os.path.getsize(path) < login_log["position"]:
        login_log.update(NEW_LOG, path=path)
    with open(path, "rb") as log:
        log.seek(login_log["position"])
        for line in log:
            if not line.endswith(b"\n"):
                break
            login_log["position"] += len(line)
            if any(word in line for word in LOGIN_WORDS):
                note_log_line(line)


def read_login_log():
    with login_log_lock:
        path = login_log_path()
        if os.path.isfile(path):
            read_new_lines(path)
        else:
            login_log.update(NEW_LOG)
        return dict(login_log)


def start_login_log():
    before = read_login_log()
    with login_log_lock:
        login_log.update(code="", opened=False, dropped=False, socket_is_old=False)
    return before


def delete_login_log():
    if os.path.isfile(login_log_path()):
        os.remove(login_log_path())
