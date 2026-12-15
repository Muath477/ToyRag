import json
import os
import shlex
import shutil

from app import settings

ENGINES = ("goose", "hermes")


class EngineError(Exception):
    pass


def engine_file():
    return os.path.join(settings.DATA_FOLDER, "engine.json")


def read_engine():
    try:
        with open(engine_file(), encoding="utf-8") as saved_file:
            engine = json.load(saved_file).get("engine")
    except (OSError, ValueError, AttributeError):
        return "goose"
    return engine if engine in ENGINES else "goose"


def save_engine(engine):
    if engine not in ENGINES:
        raise EngineError("المحرّك لازم يكون goose أو hermes")
    os.makedirs(settings.DATA_FOLDER, exist_ok=True)
    with open(engine_file(), "w", encoding="utf-8") as saved_file:
        json.dump({"engine": engine}, saved_file)


def is_installed(command):
    command_parts = shlex.split(command)
    return bool(command_parts) and shutil.which(command_parts[0]) is not None


def local_context_size():
    try:
        return int(str(settings.OLLAMA_CONTEXT).strip())
    except ValueError:
        return 0


def engine_state():
    installed = {
        "goose": is_installed(settings.GOOSE_COMMAND),
        "hermes": is_installed(settings.HERMES_COMMAND),
    }
    return {"engine": read_engine(), "installed": installed, "context": local_context_size()}
