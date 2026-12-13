import json

from app import settings
from app.chat_history import chat_exists, create_chat, load_messages, save_message
from app.chat_prompt import build_prompt
from app.goose_chat import start_goose_chat
from app.mcp_servers import make_session_servers
from app.team_pick import pick_team
from app.team_run import read_request, run_team


def read_client_message(message_text):
    try:
        message = json.loads(message_text)
    except ValueError:
        return None
    return message if isinstance(message, dict) else None


def is_answer_for(answer, permission_request):
    if not answer or answer.get("type") != "permission_answer":
        return False
    return answer.get("requestId") == permission_request["requestId"]


def is_saved_chat_id(chat_id):
    return type(chat_id) is int and 0 < chat_id < 2**63


class ChatConnection:
    def __init__(self, websocket):
        self.websocket = websocket
        self.chat = None
        self.goose_setup = None
        self.reply_parts = []

    async def send(self, message):
        await self.websocket.send_json(message)

    async def on_text(self, text):
        self.reply_parts.append(text)
        await self.send({"type": "text", "text": text})

    async def on_tool(self, tool_update):
        await self.send({"type": "tool", **tool_update})

    async def on_permission(self, permission_request):
        await self.send({"type": "permission", **permission_request})
        while True:
            answer = read_client_message(await self.websocket.receive_text())
            if is_answer_for(answer, permission_request):
                return answer.get("optionId")
            await self.send({"type": "error", "text": "answer the open permission request first"})

    async def open_goose(self, model, chat_id):
        mcp_servers = make_session_servers(settings.MCP_SERVERS_FILE)
        goose_setup = [model["id"], chat_id, mcp_servers]
        if self.chat is not None and self.goose_setup == goose_setup:
            return False
        await self.close()
        self.chat = await start_goose_chat(model, mcp_servers)
        self.goose_setup = goose_setup
        return True

    async def close(self):
        if self.chat is not None:
            await self.chat.stop()
        self.chat = None
        self.goose_setup = None

    async def find_chat(self, message, user_text):
        chat_id = message.get("chatId")
        if is_saved_chat_id(chat_id) and chat_exists(settings.HISTORY_FILE, chat_id):
            return chat_id
        new_chat = create_chat(settings.HISTORY_FILE, user_text)
        await self.send({"type": "chat", "chatId": new_chat["id"], "title": new_chat["title"]})
        return new_chat["id"]

    async def ask_fresh(self, model, prompt_text):
        await self.close()
        self.chat = await start_goose_chat(model, make_session_servers(settings.MCP_SERVERS_FILE))
        first_part = len(self.reply_parts)
        await self.chat.ask(prompt_text, self)
        return "".join(self.reply_parts[first_part:])

    async def answer_alone(self, model, request):
        earlier_messages = []
        if await self.open_goose(model, request["chat_id"]):
            earlier_messages = load_messages(settings.HISTORY_FILE, request["chat_id"])
        agent_name = request["agents"][0] if request["agents"] else ""
        prompt_text = build_prompt(request["text"], request["skill"], agent_name, earlier_messages)
        await self.chat.ask(prompt_text, self)

    async def answer(self, message, model):
        request = read_request(message)
        request["chat_id"] = await self.find_chat(message, request["text"])
        self.reply_parts = []
        if request["team_size"]:
            request["agents"] = await pick_team(model, request)
            await self.on_text(write_team_line(request["agents"]))
        if len(request["agents"]) > 1:
            await run_team(self, model, request)
        else:
            await self.answer_alone(model, request)
        save_exchange(request["chat_id"], request["shown_text"], "".join(self.reply_parts))
        await self.send({"type": "done"})


def write_team_line(agent_names):
    agent_tags = "، ".join(f"@{name}" for name in agent_names)
    return f"الفريق: {agent_tags}\n\n"


def save_exchange(chat_id, user_text, reply_text):
    if not chat_exists(settings.HISTORY_FILE, chat_id):
        return
    save_message(settings.HISTORY_FILE, chat_id, "user", user_text)
    save_message(settings.HISTORY_FILE, chat_id, "assistant", reply_text)
