import asyncio
import os
import shutil

from app import settings
from app.mcp_client import McpClientError, start_mcp_client
from app.whatsapp_login_log import delete_login_log, read_login_log, start_login_log

OPEN_WAIT_SECONDS = 15
link_lock = asyncio.Lock()
running_link = {"client": None}


def make_server_environment():
    environment = dict(os.environ)
    environment["WHATSAPP_MCP_DATA_DIR"] = settings.WHATSAPP_FOLDER
    return environment


def find_server_file():
    server_file = os.path.join(settings.WHATSAPP_SERVER_FOLDER, "src", "main.ts")
    if not os.path.isfile(server_file):
        raise McpClientError("سيرفر الواتساب مو موجود، حدّث Toyrag بـ docker compose up -d --build")
    return server_file


async def stop_running_client():
    client = running_link["client"]
    running_link["client"] = None
    if client:
        await client.stop()


def delete_link_keys():
    keys_folder = os.path.join(settings.WHATSAPP_FOLDER, "auth_info")
    if not os.path.isdir(keys_folder):
        return
    for name in os.listdir(keys_folder):
        path = os.path.join(keys_folder, name)
        if os.path.isdir(path):
            shutil.rmtree(path)
        else:
            os.remove(path)


async def wait_until_open():
    for _ in range(OPEN_WAIT_SECONDS * 5):
        login = read_login_log()
        if login["opened"] or login["code"] or login["logged_out"]:
            return
        await asyncio.sleep(0.2)


async def start_whatsapp():
    server_file = find_server_file()
    if read_login_log()["logged_out"]:
        delete_link_keys()
    for folder_name in ("auth_info", "db"):
        os.makedirs(os.path.join(settings.WHATSAPP_FOLDER, folder_name), exist_ok=True)
    was_connected = start_login_log()["connected"]
    environment = make_server_environment()
    client = await start_mcp_client("node", [server_file], settings.WHATSAPP_SERVER_FOLDER, environment)
    running_link["client"] = client
    if was_connected:
        await wait_until_open()
    return client


async def open_whatsapp():
    async with link_lock:
        client = running_link["client"]
        if client and client.is_running() and not read_login_log()["socket_is_old"]:
            return client
        await stop_running_client()
        return await start_whatsapp()


async def unlink_whatsapp():
    async with link_lock:
        await stop_running_client()
        delete_link_keys()
        delete_login_log()


def read_login_state():
    login = read_login_log()
    return {"connected": login["connected"], "code": login["code"], "running": bool(running_link["client"])}
