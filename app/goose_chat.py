import asyncio
import json
import os
import shlex

MESSAGE_SIZE_LIMIT = 10 * 1024 * 1024
STOP_WAIT_SECONDS = 5


class GooseError(Exception):
    pass


def read_reply_text(update):
    if update.get("sessionUpdate") != "agent_message_chunk":
        return ""
    content = update.get("content", {})
    if content.get("type") != "text":
        return ""
    return content.get("text", "")


class GooseChat:
    def __init__(self, process):
        self.process = process
        self.last_request_id = 0
        self.session_id = None

    async def send(self, message):
        line = json.dumps(message, ensure_ascii=False) + "\n"
        self.process.stdin.write(line.encode("utf-8"))
        await self.process.stdin.drain()

    async def read_message(self):
        while True:
            line = await self.process.stdout.readline()
            if not line:
                raise GooseError("goose stopped")
            if line.strip().startswith(b"{"):
                return json.loads(line)

    async def request(self, method, params, on_text=None):
        self.last_request_id += 1
        request_id = self.last_request_id
        await self.send({"jsonrpc": "2.0", "id": request_id, "method": method, "params": params})
        while True:
            message = await self.read_message()
            if message.get("id") == request_id and "method" not in message:
                if "error" in message:
                    raise GooseError(message["error"].get("message", "goose error"))
                return message.get("result", {})
            await self.answer_goose(message, on_text)

    async def answer_goose(self, message, on_text):
        if message.get("method") == "session/update":
            text = read_reply_text(message["params"]["update"])
            if text and on_text:
                await on_text(text)
        elif "id" in message:
            error = {"code": -32601, "message": "Toyrag does not support this yet"}
            await self.send({"jsonrpc": "2.0", "id": message["id"], "error": error})

    async def ask(self, prompt_text, on_text):
        prompt = [{"type": "text", "text": prompt_text}]
        params = {"sessionId": self.session_id, "prompt": prompt}
        prompt_answer = await self.request("session/prompt", params, on_text)
        return prompt_answer.get("stopReason", "")

    async def stop(self):
        if self.process.returncode is not None:
            return
        self.process.terminate()
        try:
            await asyncio.wait_for(self.process.wait(), STOP_WAIT_SECONDS)
        except asyncio.TimeoutError:
            self.process.kill()
            await self.process.wait()


def make_goose_environment(model):
    goose_environment = dict(os.environ)
    goose_environment["GOOSE_PROVIDER"] = model["provider"]
    goose_environment["GOOSE_MODEL"] = model["model"]
    goose_environment["GOOSE_MODE"] = "chat"
    goose_environment["GOOSE_DISABLE_KEYRING"] = "1"
    return goose_environment


async def start_goose_chat(goose_command, model, work_folder):
    process = await asyncio.create_subprocess_exec(
        *shlex.split(goose_command), "acp",
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        env=make_goose_environment(model),
        limit=MESSAGE_SIZE_LIMIT,
    )
    chat = GooseChat(process)
    try:
        await chat.request("initialize", {"protocolVersion": 1, "clientCapabilities": {}})
        session = await chat.request("session/new", {"cwd": work_folder, "mcpServers": []})
        chat.session_id = session["sessionId"]
    except (GooseError, KeyError, ValueError, TypeError):
        await chat.stop()
        raise GooseError("goose could not start a chat session")
    return chat
