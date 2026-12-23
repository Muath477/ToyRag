import asyncio
import hashlib
import json
import os
import shlex

from app import settings
from app.child_environment import make_child_environment
from app.goose_environment import MESSAGE_SIZE_LIMIT
from app.hermes_models import hermes_model_settings


def hermes_home(model):
    folder_name = hashlib.sha256(f"{model['provider']}/{model['model']}".encode("utf-8")).hexdigest()[:12]
    return os.path.join(settings.DATA_FOLDER, "hermes", folder_name)


def hermes_config(model_settings):
    return {
        "model": model_settings,
        "approvals": {"mode": "manual"},
        "security": {"allow_lazy_installs": False},
    }


def write_hermes_config(home, model_settings):
    os.makedirs(home, exist_ok=True)
    config_path = os.path.join(home, "config.yaml")
    file_handle = os.open(config_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(file_handle, "w", encoding="utf-8") as config_file:
        json.dump(hermes_config(model_settings), config_file, ensure_ascii=False, indent=2)


async def start_hermes_process(model):
    home = hermes_home(model)
    write_hermes_config(home, await hermes_model_settings(model))
    hermes_environment = make_child_environment("HERMES_")
    hermes_environment["HERMES_HOME"] = home
    return await asyncio.create_subprocess_exec(
        *shlex.split(settings.HERMES_COMMAND),
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        env=hermes_environment,
        limit=MESSAGE_SIZE_LIMIT,
    )
