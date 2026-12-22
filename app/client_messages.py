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


def is_answer_for(answer, permission_request):
    if not answer or answer.get("type") != "permission_answer":
        return False
    return answer.get("requestId") == permission_request["requestId"]


def is_saved_chat_id(chat_id):
    return type(chat_id) is int and 0 < chat_id < 2**63
