from app.chat_history import chat_exists, chat_title, load_messages
from app.chat_mentions import CHAT_CHARACTER_LIMIT
from app.chat_prompt import write_earlier_messages


def one_chat_block(history_file, account, chat_id):
    if not chat_exists(history_file, chat_id, account):
        return ""
    messages = load_messages(history_file, chat_id, account)
    if not messages:
        return ""
    transcript = write_earlier_messages(messages)[:CHAT_CHARACTER_LIMIT]
    return f'<chat title="{chat_title(history_file, chat_id)}">\n{transcript}\n</chat>'


def write_mentioned_chats(history_file, account, chat_ids):
    blocks = [one_chat_block(history_file, account, chat_id) for chat_id in chat_ids]
    kept = [block for block in blocks if block]
    if not kept:
        return ""
    joined = "\n\n".join(kept)
    return (
        "He pointed you at these other chats of his. Read them and use what they hold.\n\n"
        f"<other_chats>\n{joined}\n</other_chats>"
    )
