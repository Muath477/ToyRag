import os
import re

from app import settings
from app.arabic_text import normalize_text

PATH_PATTERN = re.compile(
    r'"((?:[A-Za-z]:[\\/]|/(?:Users|home)/)[^"\n]+)"'
    r"|(?<![\w/:.])([A-Za-z]:\\(?:[^\s\\/:\"]+(?: [^\s\\/:\"]+){0,3}\\)+[^\s\"'<>|?*،]*)"
    r"|(?<![\w/:.])((?:[A-Za-z]:[\\/]|/(?:Users|home)/)[^\s\"'<>|?*،]+)"
)
SAVE_WORDS = re.compile(
    r"\b[وف]?(?:احفظ|حط|سو|سوي|انشئ|انشي|اكتب|خزن)\w{0,3}\b|\b(?:save|create|write|make|put)\b"
)
END_MARKS = ".,;:)]؛؟"
MOVE_LIMIT = 3


def clean_path(path):
    return path.replace("\\", "/").rstrip("/")


def path_inside_host_folder(path):
    host_folder = clean_path(settings.HOST_FOLDER)
    path = clean_path(path)
    if path.casefold() == host_folder.casefold():
        return "."
    if path.casefold().startswith(f"{host_folder}/".casefold()):
        return path[len(host_folder) + 1:]
    return ""


def is_on_this_machine(path):
    return os.path.exists(path) or os.path.isdir(os.path.dirname(path))


def read_paths(text):
    paths = [next(filter(None, found.groups())).rstrip(END_MARKS) for found in PATH_PATTERN.finditer(text)]
    return list(dict.fromkeys(paths))


def pick_moves(text, paths):
    outside = [path for path in paths if not path_inside_host_folder(path) and not is_on_this_machine(path)]
    moves = {path: clean_path(path).split("/")[-1].replace(":", "") for path in outside}
    names_clash = len(set(moves.values())) < len(moves)
    if names_clash or len(moves) > MOVE_LIMIT or not SAVE_WORDS.search(normalize_text(text)):
        return {}
    return moves


def place_paths(text):
    paths = read_paths(text)
    moves = pick_moves(text, paths)
    shared = {path: path_inside_host_folder(path) for path in paths if path_inside_host_folder(path)}
    for path, placed in sorted((shared | moves).items(), key=lambda pair: -len(pair[0])):
        text = text.replace(path, placed)
    moved = [{"from": path, "to": placed} for path, placed in moves.items()]
    kept = [path for path in paths if path not in shared and path not in moves]
    return text, moved, kept
