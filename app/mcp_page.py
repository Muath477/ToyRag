import asyncio
from urllib.parse import urlparse

from fastapi import APIRouter

from app import settings
from app.mcp_servers import read_mcp_servers
from app.whatsapp_link import read_login_state

mcp_page_router = APIRouter()
LAPTOP_HOSTS = ("localhost", "127.0.0.1", "::1")
ANSWER_SECONDS = 2


def read_address(url):
    try:
        address = urlparse(url)
        port = address.port or (443 if address.scheme == "https" else 80)
    except ValueError:
        return "", 0
    return address.hostname or "", port


def browser_command():
    host, port = read_address(settings.BROWSER_MCP_URL)
    if host not in LAPTOP_HOSTS:
        return ""
    return f"npx @playwright/mcp@latest --port {port}"


async def address_answers(url):
    host, port = read_address(url)
    if not host:
        return False
    try:
        _, writer = await asyncio.wait_for(asyncio.open_connection(host, port), ANSWER_SECONDS)
    except (OSError, ValueError, TimeoutError):
        return False
    writer.close()
    return True


async def server_state(server):
    if server["name"] == "whatsapp":
        return "up" if read_login_state()["connected"] else "unlinked"
    if "url" not in server:
        return "command"
    return "up" if await address_answers(server["url"]) else "down"


@mcp_page_router.get("/api/mcp-servers/page")
def get_mcp_page():
    return {"browserCommand": browser_command(), "whatsappLinked": bool(read_login_state()["connected"])}


@mcp_page_router.get("/api/mcp-servers/states")
async def get_server_states():
    servers = read_mcp_servers(settings.MCP_SERVERS_FILE)
    states = await asyncio.gather(*[server_state(server) for server in servers])
    return {server["name"]: state for server, state in zip(servers, states)}
