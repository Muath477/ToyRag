import io

import segno
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app.whatsapp_link import read_login_state
from app.whatsapp_loop import loop_state

whatsapp_router = APIRouter()


@whatsapp_router.get("/api/whatsapp")
def get_whatsapp_state():
    return {"login": read_login_state(), "check": loop_state}


@whatsapp_router.get("/api/whatsapp/qr.svg")
def get_login_code():
    code = read_login_state()["code"]
    if not code:
        raise HTTPException(status_code=404, detail="ما فيه رمز للحين")
    picture = io.BytesIO()
    segno.make(code, error="l").save(picture, kind="svg", scale=6, border=2, dark="#111", light="#fff")
    return Response(picture.getvalue(), media_type="image/svg+xml", headers={"Cache-Control": "no-store"})
