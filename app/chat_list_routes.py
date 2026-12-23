from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app import settings
from app.chat_history import rename_chat
from app.memory_routes import find_account

LONGEST_TITLE = 80
chat_list_router = APIRouter()


class ChatTitleForm(BaseModel):
    title: str


def clean_title(title):
    whole_letters = title.encode("utf-8", "ignore").decode("utf-8")
    return " ".join(whole_letters.split())


@chat_list_router.patch("/api/chats/{chat_id}")
def change_chat_title(chat_id: int, form: ChatTitleForm, request: Request):
    title = clean_title(form.title)
    if not title:
        raise HTTPException(status_code=400, detail="اكتب عنوان للمحادثة.")
    if len(title) > LONGEST_TITLE:
        raise HTTPException(status_code=400, detail=f"العنوان طويل. الحد {LONGEST_TITLE} حرف.")
    if not rename_chat(settings.HISTORY_FILE, chat_id, find_account(request.cookies), title):
        raise HTTPException(status_code=404, detail="المحادثة غير موجودة")
    return {"id": chat_id, "title": title}
