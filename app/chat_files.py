from app import settings
from app.knowledge_collections import add_collection, list_collections

CHAT_FILES_NAME = "ملفات المحادثة"


def chat_files_collection(account):
    for collection in list_collections(settings.KNOWLEDGE_FILE, account):
        if collection["name"] == CHAT_FILES_NAME:
            return collection["id"]
    return add_collection(settings.KNOWLEDGE_FILE, account, CHAT_FILES_NAME)["id"]
