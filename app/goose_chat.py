import asyncio
import json
import shlex

from app import settings
from app.goose_updates import make_permission_answer, read_permission_request
from app.goose_updates import read_reply_text, read_tool_update
from app.goose_environment import make_goose_environment

MESSAGE_SIZE_LIMIT = 10 * 1024 * 1024
STOP_WAIT_SECONDS = 5


class GooseError(Exception):
    pass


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

    async def request(self, method, params, listener=None):
        self.last_request_id += 1
        request_id = self.last_request_id
        await self.send({"jsonrpc": "2.0", "id": request_id, "method": method, "params": params})
        while True:
            message = await self.read_message()
            if message.get("id") == request_id and "method" not in message:
                if "error" in message:
                    raise GooseError(message["error"].get("message", "goose error"))
                return message.get("result", {})
            await self.answer_goose(message, listener)

    async def answer_goose(self, message, listener):
        method = message.get("method")
        if method == "session/update" and listener:
            await self.pass_update(message["params"]["update"], listener)
        elif method == "session/request_permission" and listener:
            permission_request = read_permission_request(message["params"])
            permission_request["requestId"] = str(message["id"])
            chosen_option_id = await listener.on_permission(permission_request)
            permission_answer = make_permission_answer(permission_request, chosen_option_id)
            await self.send({"jsonrpc": "2.0", "id": message["id"], "result": permission_answer})
        elif "id" in message and method:
            error = {"code": -32601, "message": "Toyrag does not support this yet"}
            await self.send({"jsonrpc": "2.0", "id": message["id"], "error": error})

    async def pass_update(self, update, listener):
        text = read_reply_text(update)
        if text:
            await listener.on_text(text)
        tool_update = read_tool_update(update)
        if tool_update:
            await listener.on_tool(tool_update)

    async def ask(self, prompt_text, listener):
        prompt = [{"type": "text", "text": prompt_text}]
        params = {"sessionId": self.session_id, "prompt": prompt}
        prompt_answer = await self.request("session/prompt", params, listener)
        return prompt_answer.get("stopReason", "")

    async def stop(self):
        self.process.stdin.close()
        if self.process.returncode is None:
            await self.end_process()
        await self.read_last_output()

    async def end_process(self):
        self.process.terminate()
        try:
            await asyncio.wait_for(self.process.wait(), STOP_WAIT_SECONDS)
        except asyncio.TimeoutError:
            self.process.kill()
            await self.process.wait()

    async def read_last_output(self):
        try:
            await asyncio.wait_for(self.process.stdout.read(), STOP_WAIT_SECONDS)
        except (RuntimeError, asyncio.TimeoutError):
            return


async def open_session(chat, mcp_servers):
    try:
        await chat.request("initialize", {"protocolVersion": 1, "clientCapabilities": {}})
        params = {"cwd": settings.WORK_FOLDER, "mcpServers": mcp_servers}
        session = await chat.request("session/new", params)
        chat.session_id = session["sessionId"]
    except (GooseError, KeyError, ValueError, TypeError):
        await chat.stop()
        raise GooseError("goose could not start a chat session")


async def start_goose_chat(model, mcp_servers):
    process = await asyncio.create_subprocess_exec(
        *shlex.split(settings.GOOSE_COMMAND), "acp",
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        env=make_goose_environment(model),
        limit=MESSAGE_SIZE_LIMIT,
    )
    chat = GooseChat(process)
    await open_session(chat, mcp_servers)
    return chat
