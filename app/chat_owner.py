from app import settings
from app.chat_history import give_old_chats
from app.index_worker import ask_for_backfill
from app.user_store import first_user_email


def give_old_chats_to_first_user():
    email = first_user_email(settings.USERS_FILE)
    if email:
        give_old_chats(settings.HISTORY_FILE, email)
        ask_for_backfill()
