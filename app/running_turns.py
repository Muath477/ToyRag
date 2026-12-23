from app import settings
from app.chat_history import chat_exists

STILL_RUNNING_TEXT = "هالمحادثة لسه ترد. انتظر الرد يخلص، أو وقّفه."
running_connections = {}


def is_running(chat_id):
    return chat_id in running_connections


def is_anything_running():
    return bool(running_connections)


def start_running(chat_id, connection):
    if is_running(chat_id):
        return False
    running_connections[chat_id] = connection
    return True


def end_running(connection):
    for chat_id, running_connection in list(running_connections.items()):
        if running_connection is connection:
            del running_connections[chat_id]


def find_running(chat_id, account):
    connection = running_connections.get(chat_id)
    if connection and chat_exists(settings.HISTORY_FILE, chat_id, account):
        return connection
    return None


def stop_running(chat_id, account):
    connection = find_running(chat_id, account)
    if connection and connection.stop_turn:
        connection.stop_turn()


def answer_running(chat_id, account, message_text):
    connection = find_running(chat_id, account)
    if connection and connection.open_permission:
        connection.inbox.put_nowait(message_text)
