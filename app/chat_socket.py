import sqlite3

from fastapi import WebSocket, WebSocketDisconnect

from app import settings
from app.chat_connection import ChatConnection, read_client_message
from app.goose_chat import GooseError
from app.model_choices import find_model, list_all_models

CHAT_PROBLEMS = (
    GooseError, OSError, ValueError, KeyError, TypeError,
    AttributeError, OverflowError, sqlite3.Error,
)


async def answer_chat_message(connection, message):
    models = await list_all_models(settings.OLLAMA_URL, settings.API_MODELS)
    model = find_model(models, message.get("modelId"))
    if model is None:
        await connection.send({"type": "error", "text": "model not found"})
        return
    try:
        await connection.answer(message, model)
    except CHAT_PROBLEMS as problem:
        await connection.close()
        await connection.send({"type": "error", "text": str(problem)})


async def route_client_message(connection, message):
    if message is None:
        await connection.send({"type": "error", "text": "message must be a JSON object"})
    elif message.get("type", "message") == "message":
        await answer_chat_message(connection, message)
    else:
        await connection.send({"type": "error", "text": "nothing is waiting for this answer"})


async def run_chat_socket(websocket: WebSocket):
    await websocket.accept()
    connection = ChatConnection(websocket)
    try:
        while True:
            message_text = await websocket.receive_text()
            await route_client_message(connection, read_client_message(message_text))
    except WebSocketDisconnect:
        pass
    finally:
        await connection.close()
