from fastapi import WebSocket, WebSocketDisconnect

from app import settings
from app.chat_connection import ChatConnection
from app.turn_runner import TurnRunner
from app.unfinished_turn import keep_unfinished_turn
from app.client_messages import read_client_message
from app.chat_problems import CHAT_PROBLEMS
from app.error_text import explain_problem
from app.login_gate import needs_login
from app.memory_routes import find_account
from app.model_choices import find_model, list_chat_models
from app.ollama_models import OLLAMA_DOWN_TEXT, read_ollama_state
from app.origin_check import is_allowed_host
from app.signed_in_reader import LOGIN_NEEDED_CODE, SignedInReader
from app.whatsapp_store import remember_chat_model

MAX_MESSAGE_CHARACTERS = 200_000
LOCAL_HOSTS = ("localhost", "127.0.0.1")
POLICY_VIOLATION_CODE = 1008
MODEL_GONE_TEXT = "الموديل اللي اخترته مو موجود. اختر موديل ثاني من تحت الصندوق."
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
    if not is_allowed_host(websocket.headers.get("host", "")):
        return False
    origin = websocket.headers.get("origin")
    if origin is None:
        return True
    return origin.lower() in list_allowed_origins(websocket)


async def explain_missing_model(model_id):
    if str(model_id).startswith("ollama/"):
        ollama = await read_ollama_state(settings.OLLAMA_URL)
        if not ollama["running"]:
            return OLLAMA_DOWN_TEXT
    return MODEL_GONE_TEXT


async def answer_chat_message(connection, message):
    models = await list_chat_models()
    model = find_model(models, message.get("modelId"))
    if model is None:
        await connection.send({"type": "error", "text": await explain_missing_model(message.get("modelId"))})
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
        await connection.send({"type": "error", "text": "ما قدرت أقرأ رسالتك. حدّث الصفحة وأرسلها مرة ثانية."})
    elif message.get("type", "message") == "message":
        await answer_chat_message(connection, message)
    else:
        await connection.send({"type": "notice", "text": "هذا الطلب انتهى، ما يحتاج تجاوب عليه."})


async def run_chat_socket(websocket: WebSocket):
    if not is_allowed_origin(websocket):
        await websocket.close(code=POLICY_VIOLATION_CODE)
        return
    await websocket.accept()
    if needs_login(websocket.cookies):
        await websocket.close(code=LOGIN_NEEDED_CODE)
        return
    connection = ChatConnection(websocket)
    connection.account = find_account(websocket.cookies)
    try:
        await TurnRunner(connection, SignedInReader(websocket), route_client_message).run()
    except WebSocketDisconnect:
        pass
    finally:
        keep_unfinished_turn(connection)
        await connection.close()
