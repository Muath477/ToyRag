from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app import settings
from app.goose_chat import GooseError
from app.mcp_client import McpClientError
from app.mcp_servers import McpServerError, add_mcp_server
from app.model_choices import find_model, list_chat_models
from app.service_names import find_service
from app.whatsapp_link import read_login_state
from app.whatsapp_style import learn_my_style
from app.whatsapp_tools import set_whatsapp_auto_reply

connect_router = APIRouter()


class ConnectForm(BaseModel):
    name: str


class LearnForm(BaseModel):
    modelId: str


class AutoReplyForm(BaseModel):
    enabled: bool
    start_hour: int | None = None
    end_hour: int | None = None


@connect_router.post("/api/connect")
def connect_service(form: ConnectForm):
    service = find_service(form.name)
    if service["kind"] in ("browser", "site") and not service["needsLogin"]:
        try:
            add_mcp_server(settings.MCP_SERVERS_FILE, "browser", settings.BROWSER_MCP_URL)
        except McpServerError as problem:
            raise HTTPException(status_code=400, detail=str(problem))
    return service


@connect_router.post("/api/whatsapp/learn")
async def learn_whatsapp_style(form: LearnForm):
    if not read_login_state()["connected"]:
        raise HTTPException(status_code=409, detail="الواتساب مو مربوط")
    model = find_model(await list_chat_models(), form.modelId)
    if model is None:
        raise HTTPException(status_code=400, detail="اختر موديل أول")
    try:
        learned = await learn_my_style(model)
    except (GooseError, McpClientError, OSError) as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"notes": learned["style_notes"], "examples": len(learned["style_examples"])}


@connect_router.post("/api/whatsapp/auto-reply")
async def change_auto_reply(form: AutoReplyForm):
    changes = {name: value for name, value in form.model_dump().items() if value is not None}
    try:
        return {"text": await set_whatsapp_auto_reply(changes)}
    except ValueError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
