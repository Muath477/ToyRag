from fastapi import APIRouter, HTTPException, Request, WebSocket

from app import settings
from app.agent_library import list_agents
from app.chat_history import chat_exists, delete_chat, list_chats, load_messages
from app.chat_socket import run_chat_socket
from app.knowledge_indexing import forget_chat
from app.memory_routes import find_account
from app.model_choices import list_chat_models
from app.react_pages import react_page
from app.running_turns import stop_running
from app.skill_library import list_skills

page_router = APIRouter()
CHAT_MISSING_TEXT = "المحادثة غير موجودة"


@page_router.get("/")
def chat_page():
    return react_page()


@page_router.get("/c/{chat_id}")
def saved_chat_page(chat_id: int):
    return react_page()


@page_router.get("/plugins")
def plugins_page():
    return react_page()


@page_router.get("/mcp")
def mcp_page():
    return react_page()


@page_router.get("/api/chats")
def get_chats(request: Request):
    return list_chats(settings.HISTORY_FILE, find_account(request.cookies))


@page_router.get("/api/chats/{chat_id}/messages")
def get_chat_messages(chat_id: int, request: Request):
    account = find_account(request.cookies)
    if not chat_exists(settings.HISTORY_FILE, chat_id, account):
        raise HTTPException(status_code=404, detail=CHAT_MISSING_TEXT)
    return load_messages(settings.HISTORY_FILE, chat_id, account)


@page_router.delete("/api/chats/{chat_id}")
async def remove_chat(chat_id: int, request: Request):
    account = find_account(request.cookies)
    stop_running(chat_id, account)
    if not delete_chat(settings.HISTORY_FILE, chat_id, account):
        raise HTTPException(status_code=404, detail=CHAT_MISSING_TEXT)
    forget_chat(account, chat_id)
    return {"deleted": chat_id}


@page_router.get("/api/models")
async def get_models():
    return await list_chat_models()


@page_router.get("/api/skills")
def get_skills():
    return list_skills(settings.SKILLS_FOLDER, settings.PLUGINS_FOLDER)


@page_router.get("/api/agents")
def get_agents():
    return list_agents(settings.AGENTS_FOLDER, settings.PLUGINS_FOLDER, settings.MY_AGENTS_FOLDER)


@page_router.websocket("/ws/chat")
async def chat_socket(websocket: WebSocket):
    await run_chat_socket(websocket)
