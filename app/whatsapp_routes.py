import io
import os
from datetime import datetime, timezone

import segno
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel, Field

from app import settings
from app.goose_chat import GooseError
from app.mcp_client import McpClientError
from app.whatsapp_link import close_whatsapp, open_whatsapp, read_login_state
from app.whatsapp_loop import find_chosen_model, loop_state
from app.whatsapp_reply import utc_text
from app.whatsapp_store import load_report, load_whatsapp_settings, save_whatsapp_settings
from app.whatsapp_style import learn_my_style

whatsapp_router = APIRouter()


class WhatsAppForm(BaseModel):
    enabled: bool
    model: str = Field("", max_length=200)
    start_hour: int = Field(ge=0, le=23)
    end_hour: int = Field(ge=0, le=23)
    utc_offset_minutes: int = Field(180, ge=-720, le=840)
    say_it_is_automatic: bool = True
    automatic_note: str = Field("", max_length=80)
    instructions: str = Field("", max_length=3000)
    style_notes: str = Field("", max_length=3000)


@whatsapp_router.get("/whatsapp")
def whatsapp_page():
    return FileResponse(os.path.join(settings.WEB_FOLDER, "whatsapp.html"))


@whatsapp_router.get("/api/whatsapp")
def get_whatsapp_state():
    return {"settings": load_whatsapp_settings(), "login": read_login_state(), "check": loop_state}


@whatsapp_router.post("/api/whatsapp/settings")
def save_whatsapp_form(form: WhatsAppForm):
    changes = form.model_dump()
    if form.enabled and not load_whatsapp_settings()["enabled"]:
        changes["enabled_at"] = utc_text(datetime.now(timezone.utc))
    return save_whatsapp_settings(changes)


@whatsapp_router.post("/api/whatsapp/connect")
async def connect_whatsapp():
    try:
        await open_whatsapp()
    except (McpClientError, OSError) as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return read_login_state()


@whatsapp_router.post("/api/whatsapp/disconnect")
async def disconnect_whatsapp():
    save_whatsapp_settings({"enabled": False})
    await close_whatsapp()
    return read_login_state()


@whatsapp_router.get("/api/whatsapp/qr.svg")
def get_login_code():
    code = read_login_state()["code"]
    if not code:
        raise HTTPException(status_code=404, detail="ما فيه رمز للحين")
    picture = io.BytesIO()
    segno.make(code, error="l").save(picture, kind="svg", scale=6, border=2, dark="#111", light="#fff")
    return Response(picture.getvalue(), media_type="image/svg+xml", headers={"Cache-Control": "no-store"})


@whatsapp_router.post("/api/whatsapp/learn")
async def learn_whatsapp_style():
    try:
        model = await find_chosen_model(load_whatsapp_settings()["model"])
        return await learn_my_style(model)
    except (McpClientError, GooseError, OSError) as problem:
        raise HTTPException(status_code=400, detail=str(problem))


@whatsapp_router.get("/api/whatsapp/report")
def get_whatsapp_report():
    return load_report()
