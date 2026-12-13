import asyncio
import os
import shlex

from app import settings
from app.api_keys import read_provider_key
from app.custom_providers import write_custom_provider

MESSAGE_SIZE_LIMIT = 10 * 1024 * 1024
STOP_WAIT_SECONDS = 5


def make_goose_environment(model):
    goose_environment = dict(os.environ)
    goose_environment["GOOSE_PROVIDER"] = model["provider"]
    goose_environment["GOOSE_MODEL"] = model["model"]
    goose_environment["GOOSE_MODE"] = settings.GOOSE_MODE
    goose_environment["GOOSE_DISABLE_KEYRING"] = "1"
    goose_environment["GOOSE_DISABLE_SESSION_NAMING"] = "true"
    goose_environment["GOOSE_TELEMETRY_OFF"] = "true"
    if os.path.isfile(settings.GOOSE_CONFIG_FILE):
        goose_environment["GOOSE_ADDITIONAL_CONFIG_FILES"] = settings.GOOSE_CONFIG_FILE
    goose_environment.update(read_provider_key(settings.API_KEYS_FILE, model["provider"]))
    if model["provider"] == "ollama":
        goose_environment["GOOSE_INPUT_LIMIT"] = settings.OLLAMA_CONTEXT
        goose_environment["GOOSE_CONTEXT_LIMIT"] = settings.OLLAMA_CONTEXT
        goose_environment["GOOSE_THINKING_EFFORT"] = settings.LOCAL_THINKING
    return goose_environment


async def start_goose_process(model):
    write_custom_provider(model["provider"], model["model"])
    goose_command = shlex.split(settings.GOOSE_COMMAND) + ["acp"]
    return await asyncio.create_subprocess_exec(
        *goose_command,
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        env=make_goose_environment(model),
        limit=MESSAGE_SIZE_LIMIT,
    )


async def end_goose_process(process):
    process.terminate()
    try:
        await asyncio.wait_for(process.wait(), STOP_WAIT_SECONDS)
    except asyncio.TimeoutError:
        process.kill()
        await process.wait()


async def read_last_output(process):
    try:
        await asyncio.wait_for(process.stdout.read(), STOP_WAIT_SECONDS)
    except (RuntimeError, asyncio.TimeoutError):
        return


async def stop_goose_process(process):
    process.stdin.close()
    if process.returncode is None:
        await end_goose_process(process)
    await read_last_output(process)
