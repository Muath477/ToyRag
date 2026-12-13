import asyncio
import json
import os

from app import settings
from app.mcp_client import McpClientError, start_mcp_client

LOG_TAIL_BYTES = 300_000
link_lock = asyncio.Lock()
running_link = {"client": None}


def make_server_environment():
    environment = dict(os.environ)
    environment["WHATSAPP_MCP_DATA_DIR"] = settings.WHATSAPP_FOLDER
    return environment


async def open_whatsapp():
    async with link_lock:
        client = running_link["client"]
        if client and client.is_running():
            return client
        for folder_name in ("auth_info", "db"):
            os.makedirs(os.path.join(settings.WHATSAPP_FOLDER, folder_name), exist_ok=True)
        server_file = os.path.join(settings.WHATSAPP_SERVER_FOLDER, "src", "main.ts")
        if not os.path.isfile(server_file):
            raise McpClientError("سيرفر الواتساب مو موجود، حدّث Toyrag بـ docker compose up -d --build")
        environment = make_server_environment()
        client = await start_mcp_client("node", [server_file], settings.WHATSAPP_SERVER_FOLDER, environment)
        running_link["client"] = client
        return client


async def close_whatsapp():
    async with link_lock:
        client = running_link["client"]
        running_link["client"] = None
    if client:
        await client.stop()


def read_json_list(text):
    try:
        value = json.loads(text)
    except ValueError:
        return []
    return value if isinstance(value, list) else []


async def list_whatsapp_chats(limit):
    client = await open_whatsapp()
    text = await client.call_tool("list_chats", {"limit": limit, "include_last_message": True})
    return read_json_list(text)


async def list_chat_messages(chat_id, limit):
    client = await open_whatsapp()
    text = await client.call_tool("list_messages", {"chat_jid": chat_id, "limit": limit})
    messages = read_json_list(text)
    return sorted(messages, key=lambda message: message.get("timestamp", ""))


async def send_whatsapp_message(chat_id, text):
    client = await open_whatsapp()
    return await client.call_tool("send_message", {"recipient": chat_id, "message": text})


def read_log_line(line, login):
    try:
        entry = json.loads(line)
    except ValueError:
        return
    if entry.get("qrCodeData"):
        login.update(connected=False, code=entry["qrCodeData"])
    elif str(entry.get("msg", "")).startswith("Connection opened"):
        login.update(connected=True, code="")
    elif str(entry.get("msg", "")).startswith("Connection closed"):
        login.update(connected=False)


def read_login_state():
    login = {"connected": False, "code": "", "running": bool(running_link["client"])}
    log_file = os.path.join(settings.WHATSAPP_FOLDER, "wa-logs.txt")
    if not os.path.isfile(log_file):
        return login
    with open(log_file, "rb") as log:
        log.seek(max(0, os.path.getsize(log_file) - LOG_TAIL_BYTES))
        tail = log.read().decode("utf-8", errors="replace")
    for line in tail.splitlines():
        read_log_line(line, login)
    return login
