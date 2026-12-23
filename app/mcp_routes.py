from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app import settings
from app.mcp_servers import McpServerError, add_mcp_command, add_mcp_server, read_mcp_servers, remove_mcp_server
from app.taken_name import TakenNameError
from app.whatsapp_mcp import whatsapp_mcp_address

mcp_router = APIRouter()


class McpServerForm(BaseModel):
    name: str
    url: str = ""
    command: str = ""
    replace: bool = False


@mcp_router.get("/api/mcp-servers")
def get_mcp_servers():
    return read_mcp_servers(settings.MCP_SERVERS_FILE)


@mcp_router.post("/api/mcp-servers")
def save_mcp_server(form: McpServerForm):
    try:
        if form.command.strip():
            return add_mcp_command(settings.MCP_SERVERS_FILE, form.name, form.command, form.replace)
        return add_mcp_server(settings.MCP_SERVERS_FILE, form.name, form.url, form.replace)
    except McpServerError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    except TakenNameError as problem:
        raise HTTPException(status_code=409, detail=str(problem))


@mcp_router.post("/api/mcp-servers/browser")
def add_browser_server():
    try:
        return add_mcp_server(settings.MCP_SERVERS_FILE, "browser", settings.BROWSER_MCP_URL)
    except McpServerError as problem:
        raise HTTPException(status_code=400, detail=str(problem))


@mcp_router.delete("/api/mcp-servers/{server_name}")
def delete_mcp_server(server_name: str):
    remove_mcp_server(settings.MCP_SERVERS_FILE, server_name)
    return {"deleted": server_name}


@mcp_router.post("/api/mcp-servers/whatsapp")
def add_whatsapp_server():
    try:
        return add_mcp_server(settings.MCP_SERVERS_FILE, "whatsapp", whatsapp_mcp_address())
    except McpServerError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
