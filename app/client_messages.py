import json


async def receive_client_text(websocket):
    try:
        return await websocket.receive_text()
    except KeyError:
        return None


def read_client_message(message_text):
    if message_text is None:
        return None
    try:
        message = json.loads(message_text)
    except ValueError:
        return None
    return message if isinstance(message, dict) else None
