from fastapi import APIRouter, HTTPException, Request

from app import settings
from app.chat_history import chat_exists
from app.memory_routes import find_account
from app.running_turns import find_running

running_router = APIRouter()


@running_router.get("/api/chats/{chat_id}/running")
async def get_running(chat_id: int, request: Request):
    account = find_account(request.cookies)
    if not chat_exists(settings.HISTORY_FILE, chat_id, account):
        raise HTTPException(status_code=404, detail="المحادثة غير موجودة")
    connection = find_running(chat_id, account)
    return {"running": connection is not None, "permission": connection.open_permission if connection else None}
