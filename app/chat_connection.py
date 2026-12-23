import asyncio

from app import settings
from app.chat_history import chat_exists, create_chat, messages_before_now
from app.chat_knowledge import look_up_sources, save_question
from app.account_context import build_chat_prompt
from app.goose_chat import GooseError, start_goose_chat
from app.engine_choice import read_engine
from app.engine_reuse import can_reuse_engine, count_saved_messages
from app.chat_request import read_request, run_request
from app.chat_problems import CHAT_PROBLEMS
from app.failed_turn import keep_failed_turn
from app.turn_files import prepare_files
from app.turn_finish import finish_turn
from app.turn_learning import turn_learning
from app.running_turns import STILL_RUNNING_TEXT, start_running
from app.permission_wait import wait_for_permission
from app.session_servers import is_owner, pick_session_servers
from app.source_prompt import shown_sources
from app.client_messages import is_saved_chat_id
from app.send_failures import send_or_forget


class ChatConnection:
    def __init__(self, websocket):
        self.websocket = websocket
        self.account = ""
        self.inbox = asyncio.Queue()
        self.chat = None
        self.goose_setup = None
        self.reply_parts = []
        self.pending = None
        self.reader_gone = False
        self.stop_turn = None
        self.open_permission = None
        self.seen_messages = 0

    async def send(self, message):
        await send_or_forget(self, message)

    async def on_text(self, text):
        self.reply_parts.append(text)
        await self.send({"type": "text", "text": text})

    async def on_tool(self, tool_update):
        await self.send({"type": "tool", **tool_update})

    async def on_permission(self, permission_request):
        return await wait_for_permission(self, permission_request)

    async def open_goose(self, model, chat_id):
        mcp_servers = pick_session_servers(self.account)
        goose_setup = [model["id"], chat_id, mcp_servers, read_engine()]
        if can_reuse_engine(self, goose_setup, chat_id):
            return False
        await self.close()
        self.chat = await start_goose_chat(model, mcp_servers, is_owner(self.account))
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
        self.chat = await start_goose_chat(model, mcp_servers, is_owner(self.account))
        first_part = len(self.reply_parts)
        await self.chat.ask(prompt_text, self)
        return "".join(self.reply_parts[first_part:])

    async def answer_alone(self, model, request):
        fresh = await self.open_goose(model, request["chat_id"])
        chat_id = request["chat_id"]
        earlier_messages = messages_before_now(settings.HISTORY_FILE, chat_id, self.account) if fresh else []
        request["sources"] = await self.send_sources(request)
        await self.chat.ask(build_chat_prompt(request, earlier_messages, fresh), self)

    async def send_sources(self, request):
        sources = await look_up_sources(self.account, request)
        if sources:
            await self.send({"type": "sources", "items": shown_sources(sources)})
        return sources

    async def answer(self, message, model):
        turn_learning.cancel(self.account)
        request = read_request(message)
        request["chat_id"] = await self.find_chat(message, request["text"])
        if not start_running(request["chat_id"], self):
            await self.send({"type": "error", "text": STILL_RUNNING_TEXT})
            return
        question_id = save_question(request["chat_id"], self.account, request["shown_text"], request["files"])
        self.reply_parts = []
        self.pending = (request, question_id)
        try:
            await prepare_files(self, request)
            await run_request(self, model, request)
        except CHAT_PROBLEMS as problem:
            trouble = keep_failed_turn(self.account, request, question_id, "".join(self.reply_parts), problem)
            self.pending = None
            raise GooseError(trouble) from problem
        await self.end_answer(request, question_id, model)

    async def end_answer(self, request, question_id, model):
        reply_text = await finish_turn(self, request, question_id)
        self.pending = None
        self.seen_messages = count_saved_messages(self, request["chat_id"])
        if self.reply_parts:
            turn_learning.start(model, self.account, request["text"], reply_text)
        await self.send({"type": "done"})
