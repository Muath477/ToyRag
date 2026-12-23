import asyncio

from fastapi import WebSocketDisconnect

from app.client_messages import is_answer_for, read_client_message
from app.session_servers import is_owner

PAGE_CLOSED = object()
AWAY_WAIT_SECONDS = 600


async def next_message(connection, page_closed):
    if not page_closed:
        return await connection.inbox.get()
    try:
        return await asyncio.wait_for(connection.inbox.get(), AWAY_WAIT_SECONDS)
    except asyncio.TimeoutError:
        raise WebSocketDisconnect


async def wait_for_answer(connection, permission_request):
    page_closed = False
    try:
        while True:
            message_text = await next_message(connection, page_closed)
            if message_text is PAGE_CLOSED:
                page_closed = True
                continue
            answer = read_client_message(message_text)
            if is_answer_for(answer, permission_request):
                return answer.get("optionId")
            await connection.send({"type": "notice", "text": "جاوب على طلب الإذن المفتوح أول."})
    finally:
        if page_closed:
            connection.inbox.put_nowait(PAGE_CLOSED)


async def wait_for_permission(connection, permission_request):
    if not is_owner(connection.account):
        return None
    connection.open_permission = permission_request
    await connection.send({"type": "permission", **permission_request})
    try:
        return await wait_for_answer(connection, permission_request)
    finally:
        connection.open_permission = None
