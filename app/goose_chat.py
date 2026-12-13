import asyncio
import json

from app import settings
from app.goose_updates import make_permission_answer, read_permission_request
from app.goose_updates import read_reply_text, read_tool_update
from app.goose_environment import start_goose_process, stop_goose_process

GOOSE_STOPPED = "توقف goose قبل أن يكمل الرد"
GOOSE_MISSING = "تعذّر تشغيل goose، تأكد أنه مثبّت"


class GooseError(Exception):
    pass


def read_json_line(line):
    if not line.strip().startswith(b"{"):
        return None
    try:
        return json.loads(line)
    except ValueError:
        return None


class GooseChat:
    def __init__(self, process):
        self.process = process
        self.last_request_id = 0
        self.session_id = None

    async def send(self, message):
        line = json.dumps(message, ensure_ascii=False) + "\n"
        try:
            self.process.stdin.write(line.encode("utf-8"))
            await self.process.stdin.drain()
        except ConnectionError:
            raise GooseError(GOOSE_STOPPED)

    async def read_message(self):
        while True:
            line = await self.process.stdout.readline()
            if not line:
                raise GooseError(GOOSE_STOPPED)
            message = read_json_line(line)
            if message is not None:
                return message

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
        await stop_goose_process(self.process)


async def open_session(chat, mcp_servers):
    try:
        await chat.request("initialize", {"protocolVersion": 1, "clientCapabilities": {}})
        params = {"cwd": settings.WORK_FOLDER, "mcpServers": mcp_servers}
        session = await chat.request("session/new", params)
        chat.session_id = session["sessionId"]
    except (GooseError, KeyError, ValueError, TypeError):
        await chat.stop()
        raise GooseError("goose could not start a chat session")
    except asyncio.CancelledError:
        await chat.stop()
        raise


async def start_goose_chat(model, mcp_servers):
    try:
        process = await start_goose_process(model)
    except OSError:
        raise GooseError(GOOSE_MISSING)
    chat = GooseChat(process)
    await open_session(chat, mcp_servers)
    return chat
