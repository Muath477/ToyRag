import secrets

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse, Response

from app import settings
from app.goose_chat import GooseError
from app.mcp_client import McpClientError
from app.whatsapp_store import load_mcp_token
from app.whatsapp_tool_list import find_tool_action, list_tool_cards

whatsapp_mcp_router = APIRouter()
TOOL_PROBLEMS = (McpClientError, GooseError, OSError, ValueError, TypeError)
SERVER_INFO = {"name": "toyrag-whatsapp", "version": "1.0.0"}


def whatsapp_mcp_address():
    return f"{settings.TOYRAG_ADDRESS}/mcp/whatsapp/{load_mcp_token()}"


def check_token(token):
    if not secrets.compare_digest(token, load_mcp_token()):
        raise HTTPException(status_code=404)


def start_answer(message):
    version = message.get("params", {}).get("protocolVersion", "2025-03-26")
    return {"protocolVersion": version, "capabilities": {"tools": {}}, "serverInfo": SERVER_INFO}


async def call_tool(params):
    action = find_tool_action(params.get("name"))
    if action is None:
        return {"content": [{"type": "text", "text": "ما فيه أداة بهالاسم"}], "isError": True}
    try:
        text = await action(params.get("arguments") or {})
        return {"content": [{"type": "text", "text": text}], "isError": False}
    except TOOL_PROBLEMS as problem:
        return {"content": [{"type": "text", "text": str(problem)}], "isError": True}


async def answer_method(message):
    method = message.get("method")
    if method == "initialize":
        return start_answer(message)
    if method == "tools/list":
        return {"tools": list_tool_cards()}
    if method == "tools/call":
        return await call_tool(message.get("params") or {})
    if method == "ping":
        return {}
    return None


@whatsapp_mcp_router.post("/mcp/whatsapp/{token}")
async def answer_mcp_message(token: str, request: Request):
    check_token(token)
    message = await request.json()
    if not isinstance(message, dict) or "id" not in message:
        return Response(status_code=202)
    result = await answer_method(message)
    if result is None:
        error = {"code": -32601, "message": "method not found"}
        return JSONResponse({"jsonrpc": "2.0", "id": message["id"], "error": error})
    return JSONResponse({"jsonrpc": "2.0", "id": message["id"], "result": result})


@whatsapp_mcp_router.get("/mcp/whatsapp/{token}")
def refuse_event_stream(token: str):
    check_token(token)
    return Response(status_code=405)
