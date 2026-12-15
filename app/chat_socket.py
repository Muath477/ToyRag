import sqlite3

from fastapi import WebSocket, WebSocketDisconnect

from app import settings
from app.chat_connection import ChatConnection
from app.unfinished_turn import keep_unfinished_turn
from app.client_messages import read_client_message, receive_client_text
from app.chat_problems import CHAT_PROBLEMS
from app.error_text import explain_problem
from app.goose_chat import GooseError
from app.memory_routes import find_account
from app.model_choices import find_model, list_chat_models
from app.whatsapp_store import remember_chat_model

MAX_MESSAGE_CHARACTERS = 200_000
LOCAL_HOSTS = ("localhost", "127.0.0.1")
POLICY_VIOLATION_CODE = 1008
TOO_LONG_TEXT = "الرسالة طويلة جداً، اختصرها وأعد الإرسال."


def list_allowed_origins(websocket):
    host = websocket.headers.get("host", "").lower()
    allowed_origins = [f"http://{host}", f"https://{host}"]
    server_address = websocket.scope.get("server")
    if server_address:
        for local_host in LOCAL_HOSTS:
            allowed_origins.append(f"http://{local_host}:{server_address[1]}")
    return allowed_origins


def is_allowed_origin(websocket):
    origin = websocket.headers.get("origin")
    if origin is None:
        return True
    return origin.lower() in list_allowed_origins(websocket)


async def answer_chat_message(connection, message):
    models = await list_chat_models()
    model = find_model(models, message.get("modelId"))
    if model is None:
        await connection.send({"type": "error", "text": "النموذج المختار غير موجود."})
        return
    remember_chat_model(model["id"])
    message["account"] = connection.account
    try:
        await connection.answer(message, model)
    except CHAT_PROBLEMS as problem:
        await connection.close()
        await connection.send({"type": "error", "text": explain_problem(str(problem))})


async def route_client_message(connection, message_text):
    if message_text is not None and len(message_text) > MAX_MESSAGE_CHARACTERS:
        await connection.send({"type": "error", "text": TOO_LONG_TEXT})
        return
    message = read_client_message(message_text)
    if message is None:
        await connection.send({"type": "error", "text": "يجب أن تكون الرسالة كائن JSON."})
    elif message.get("type", "message") == "message":
        await answer_chat_message(connection, message)
    else:
        await connection.send({"type": "notice", "text": "هذا الطلب انتهى، ما يحتاج تجاوب عليه."})


async def run_chat_socket(websocket: WebSocket):
    if not is_allowed_origin(websocket):
        await websocket.close(code=POLICY_VIOLATION_CODE)
        return
    await websocket.accept()
    connection = ChatConnection(websocket)
    connection.account = find_account(websocket.cookies)
    try:
        while True:
            message_text = await receive_client_text(websocket)
            await route_client_message(connection, message_text)
    except WebSocketDisconnect:
        pass
    finally:
        keep_unfinished_turn(connection)
        await connection.close()
