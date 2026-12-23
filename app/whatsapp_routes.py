import io

import segno
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app import settings
from app.mcp_client import McpClientError
from app.mcp_servers import add_mcp_server, read_mcp_servers
from app.whatsapp_link import open_whatsapp, read_login_state
from app.whatsapp_loop import loop_state
from app.whatsapp_mcp import whatsapp_mcp_address
from app.whatsapp_tools import disconnect_whatsapp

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


def add_whatsapp_tools():
    for server in read_mcp_servers(settings.MCP_SERVERS_FILE):
        if server["name"] == "whatsapp":
            return False
    add_mcp_server(settings.MCP_SERVERS_FILE, "whatsapp", whatsapp_mcp_address())
    return True


@whatsapp_router.post("/api/whatsapp/connect")
async def connect_whatsapp():
    tools_added = add_whatsapp_tools()
    try:
        await open_whatsapp()
    except (McpClientError, OSError) as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"login": read_login_state(), "tools_added": tools_added}


@whatsapp_router.post("/api/whatsapp/disconnect")
async def unlink_from_page():
    try:
        return {"text": await disconnect_whatsapp({})}
    except OSError:
        raise HTTPException(status_code=500, detail="ما قدرت أمسح ملفات الربط. أعد تشغيل Toyrag وجرّب مرة ثانية.")
