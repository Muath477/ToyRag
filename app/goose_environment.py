import asyncio
import os
import shlex

from app import settings

MESSAGE_SIZE_LIMIT = 10 * 1024 * 1024
STOP_WAIT_SECONDS = 5


def make_goose_environment(model):
    goose_environment = dict(os.environ)
    goose_environment["GOOSE_PROVIDER"] = model["provider"]
    goose_environment["GOOSE_MODEL"] = model["model"]
    goose_environment["GOOSE_MODE"] = settings.GOOSE_MODE
    goose_environment["GOOSE_DISABLE_KEYRING"] = "1"
    return goose_environment


async def start_goose_process(model):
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
