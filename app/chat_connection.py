from app import settings
from app.chat_history import chat_exists, create_chat, load_messages
from app.chat_knowledge import look_up_sources, save_exchange
from app.account_context import build_chat_prompt
from app.goose_chat import start_goose_chat
from app.engine_choice import read_engine
from app.mcp_servers import make_session_servers
from app.chat_request import read_request, run_request
from app.chat_problems import CHAT_PROBLEMS
from app.error_text import CONTEXT_FULL_TEXT, is_context_full
from app.failed_turn import keep_failed_turn
from app.turn_learning import TurnLearning
from app.source_prompt import shown_sources, used_numbers
from app.client_messages import read_client_message, receive_client_text


def is_answer_for(answer, permission_request):
    if not answer or answer.get("type") != "permission_answer":
        return False
    return answer.get("requestId") == permission_request["requestId"]


def is_saved_chat_id(chat_id):
    return type(chat_id) is int and 0 < chat_id < 2**63


class ChatConnection:
    def __init__(self, websocket):
        self.websocket = websocket
        self.account = ""
        self.chat = None
        self.goose_setup = None
        self.reply_parts = []
        self.learning = TurnLearning()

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
            answer = read_client_message(await receive_client_text(self.websocket))
            if is_answer_for(answer, permission_request):
                return answer.get("optionId")
            await self.send({"type": "notice", "text": "جاوب على طلب الإذن المفتوح أول."})

    async def open_goose(self, model, chat_id):
        mcp_servers = make_session_servers(settings.MCP_SERVERS_FILE)
        goose_setup = [model["id"], chat_id, mcp_servers, read_engine()]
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
        if is_saved_chat_id(chat_id) and chat_exists(settings.HISTORY_FILE, chat_id, self.account):
            return chat_id
        new_chat = create_chat(settings.HISTORY_FILE, self.account, user_text)
        await self.send({"type": "chat", "chatId": new_chat["id"], "title": new_chat["title"]})
        return new_chat["id"]

    async def ask_fresh(self, model, prompt_text, mcp_servers):
        await self.close()
        self.chat = await start_goose_chat(model, mcp_servers)
        first_part = len(self.reply_parts)
        await self.chat.ask(prompt_text, self)
        return "".join(self.reply_parts[first_part:])

    async def answer_alone(self, model, request):
        fresh = await self.open_goose(model, request["chat_id"])
        chat_id = request["chat_id"]
        earlier_messages = load_messages(settings.HISTORY_FILE, chat_id, self.account) if fresh else []
        request["sources"] = await self.send_sources(request)
        await self.chat.ask(build_chat_prompt(request, earlier_messages, fresh), self)

    async def send_sources(self, request):
        sources = await look_up_sources(self.account, request)
        if sources:
            await self.send({"type": "sources", "items": shown_sources(sources)})
        return sources

    async def send_citations(self, reply_text, sources):
        if sources:
            await self.send({"type": "citations", "used": used_numbers(reply_text, sources)})

    async def answer(self, message, model):
        request = read_request(message)
        request["chat_id"] = await self.find_chat(message, request["text"])
        self.reply_parts = []
        try:
            await run_request(self, model, request)
        except CHAT_PROBLEMS as problem:
            keep_failed_turn(self.account, request, "".join(self.reply_parts), problem)
            raise
        reply_text = "".join(self.reply_parts)
        if is_context_full(reply_text):
            reply_text = CONTEXT_FULL_TEXT
            await self.send({"type": "error", "text": reply_text})
        await self.send_citations(reply_text, request.get("sources", []))
        save_exchange(request["chat_id"], self.account, request["shown_text"], reply_text)
        self.learning.start(model, self.account, request["text"], reply_text)
        await self.send({"type": "done"})

