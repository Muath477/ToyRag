from app import settings
from app.chat_history import load_messages


def count_saved_messages(connection, chat_id):
    return len(load_messages(settings.HISTORY_FILE, chat_id, connection.account))


def can_reuse_engine(connection, goose_setup, chat_id):
    chat = connection.chat
    if chat is None or not chat.is_running() or connection.goose_setup != goose_setup:
        return False
    return count_saved_messages(connection, chat_id) == connection.seen_messages + 1
