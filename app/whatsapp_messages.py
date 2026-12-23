import json

from app.mcp_client import McpClientError
from app.whatsapp_link import open_whatsapp

SEND_PROBLEM = "ما قدرت أتأكد إن الرسالة انرسلت. شوف المحادثة في جوالك قبل ما تعيدها."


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
    try:
        return await client.call_tool("send_message", {"recipient": chat_id, "message": text})
    except McpClientError as problem:
        raise McpClientError(SEND_PROBLEM) from problem
