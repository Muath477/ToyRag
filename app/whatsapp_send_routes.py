from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.mcp_client import McpClientError
from app.whatsapp_contacts import find_contacts, is_chat_id, read_last_messages
from app.whatsapp_link import read_login_state
from app.whatsapp_messages import send_whatsapp_message

whatsapp_send_router = APIRouter()
LONGEST_MESSAGE = 4000


class ContactForm(BaseModel):
    name: str


class SendForm(BaseModel):
    jid: str
    text: str


def check_linked():
    if not read_login_state()["connected"]:
        raise HTTPException(status_code=409, detail="الواتساب مو مربوط")


def check_chat_id(jid):
    if not is_chat_id(jid):
        raise HTTPException(status_code=400, detail="رقم المحادثة مو صحيح")


@whatsapp_send_router.post("/api/whatsapp/contacts")
async def search_contacts(form: ContactForm):
    check_linked()
    try:
        return {"contacts": await find_contacts(form.name)}
    except McpClientError as problem:
        raise HTTPException(status_code=400, detail=str(problem))


@whatsapp_send_router.post("/api/whatsapp/send")
async def send_message(form: SendForm):
    check_linked()
    check_chat_id(form.jid)
    text = form.text.strip()
    if not text or len(text) > LONGEST_MESSAGE:
        raise HTTPException(status_code=400, detail="الرسالة فاضية أو طويلة مرة")
    try:
        await send_whatsapp_message(form.jid, text)
    except McpClientError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"sent": True}


@whatsapp_send_router.get("/api/whatsapp/messages")
async def show_messages(jid: str):
    check_linked()
    check_chat_id(jid)
    try:
        return {"messages": await read_last_messages(jid, 10)}
    except McpClientError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
