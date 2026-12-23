from app import settings
from app.knowledge_sources import delete_sources, save_source

CHAT_TITLE = "محادثة: {}"
MEMORY_TITLE = "شي طلبت أتذكره"


def write_exchange_source(chat, message_id, user_text, reply_text):
    return {
        "kind": "chat", "ref": f"{chat['id']}:{message_id}",
        "title": CHAT_TITLE.format(chat["title"]), "text": f"{user_text}\n\n{reply_text}",
    }


def write_memory_source(memory):
    return {"kind": "memory", "ref": str(memory["id"]), "title": MEMORY_TITLE, "text": memory["text"]}


def index_exchange(account, chat, message_id, user_text, reply_text):
    source = write_exchange_source(chat, message_id, user_text, reply_text)
    save_source(settings.KNOWLEDGE_FILE, account, source)


def forget_chat(account, chat_id):
    delete_sources(settings.KNOWLEDGE_FILE, account, "chat", chat_id)


def index_memory(account, memory):
    save_source(settings.KNOWLEDGE_FILE, account, write_memory_source(memory))


def forget_memory(account, memory_id):
    delete_sources(settings.KNOWLEDGE_FILE, account, "memory", memory_id)
