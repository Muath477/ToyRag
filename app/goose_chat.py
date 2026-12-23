import asyncio

from app import settings
from app.child_environment import hide_provider_key
from app.engine_notes import is_engine_note
from app.engine_pipe import EnginePipe, GooseError
from app.error_text import engine_log, explain_problem
from app.goose_updates import make_permission_answer, read_permission_request
from app.goose_updates import read_error_text, read_reply_text, read_tool_update
from app.goose_environment import start_goose_process, stop_goose_process
from app.engine_choice import read_engine
from app.hermes_environment import start_hermes_process
from app.ollama_long_context import LongContextError

GOOSE_MISSING = "تعذّر تشغيل goose، تأكد أنه مثبّت"
HERMES_MISSING = "تعذّر تشغيل Hermes، تأكد أنه مثبّت أو ارجع لـ goose من الإعدادات"
START_WAIT_SECONDS = 60
START_TOO_LONG = (
    "المحرّك ما بدأ خلال دقيقة، وغالباً فيه سيرفر MCP ما يرد. "
    "افتح صفحة MCP واحذف آخر سيرفر أضفته، وأرسل رسالتك مرة ثانية."
)


class GooseChat(EnginePipe):
    def __init__(self, process):
        super().__init__(process)
        self.last_request_id = 0
        self.session_id = None
        self.engine_note = ""

    async def request(self, method, params, listener=None):
        self.last_request_id += 1
        request_id = self.last_request_id
        await self.send({"jsonrpc": "2.0", "id": request_id, "method": method, "params": params})
        while True:
            message = await self.read_message()
            if message.get("id") == request_id and "method" not in message:
                if "error" in message:
                    raise GooseError(read_error_text(message["error"]))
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
        if is_engine_note(text):
            self.engine_note = self.engine_note or text
        elif text:
            self.engine_note = ""
            await listener.on_text(text)
        tool_update = read_tool_update(update)
        if tool_update:
            await listener.on_tool(tool_update)

    async def ask(self, prompt_text, listener):
        prompt = [{"type": "text", "text": prompt_text}]
        params = {"sessionId": self.session_id, "prompt": prompt}
        self.engine_note = ""
        try:
            prompt_answer = await self.request("session/prompt", params, listener)
        except GooseError as problem:
            raise GooseError(explain_problem(self.engine_note or str(problem)))
        if self.engine_note:
            raise GooseError(explain_problem(self.engine_note))
        return prompt_answer.get("stopReason", "")

    async def stop(self):
        await stop_goose_process(self.process)


async def open_session(chat, mcp_servers, engine="goose"):
    try:
        await chat.request("initialize", {"protocolVersion": 1, "clientCapabilities": {}})
        params = {"cwd": settings.WORK_FOLDER, "mcpServers": mcp_servers}
        session = await chat.request("session/new", params)
        chat.session_id = session["sessionId"]
    except (GooseError, KeyError, ValueError, TypeError) as problem:
        engine_log.warning("%s session did not start: %s", engine, problem)
        await chat.stop()
        raise GooseError(f"{engine} could not start a chat session")
    except asyncio.CancelledError:
        await chat.stop()
        raise


async def start_engine_process(engine, model, with_tools):
    try:
        if engine == "hermes":
            return await start_hermes_process(model)
        return await start_goose_process(model, with_tools)
    except OSError:
        raise GooseError(HERMES_MISSING if engine == "hermes" else GOOSE_MISSING)
    except (LongContextError, ValueError) as problem:
        raise GooseError(str(problem))


async def start_goose_chat(model, mcp_servers, with_tools=True):
    engine = read_engine() if with_tools else "goose"
    chat = GooseChat(await start_engine_process(engine, model, with_tools))
    session_servers = hide_provider_key(mcp_servers, model["provider"])
    try:
        await asyncio.wait_for(open_session(chat, session_servers, engine), START_WAIT_SECONDS)
    except asyncio.TimeoutError:
        raise GooseError(START_TOO_LONG)
    except GooseError as problem:
        raise GooseError(explain_problem(str(problem)))
    return chat
