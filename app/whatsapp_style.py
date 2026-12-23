from app.model_text import ask_model_for_text
from app.whatsapp_messages import list_chat_messages, list_whatsapp_chats
from app.whatsapp_store import save_whatsapp_settings

CHATS_TO_READ = 30
MESSAGES_PER_CHAT = 60
SAMPLE_LIMIT = 150
EXAMPLE_LIMIT = 15


def is_useful_text(message):
    text = str(message.get("content") or "").strip()
    return message.get("is_from_me") and 0 < len(text) <= 300 and not text.startswith("[")


async def collect_my_messages():
    my_messages = []
    for chat in await list_whatsapp_chats(CHATS_TO_READ):
        if chat.get("is_group"):
            continue
        for message in await list_chat_messages(chat["jid"], MESSAGES_PER_CHAT):
            if is_useful_text(message):
                my_messages.append(message["content"].strip())
    return my_messages[-SAMPLE_LIMIT:]


def build_style_prompt(my_messages):
    lines = "\n".join(f"- {text}" for text in my_messages)
    return (
        "هذي رسائل كتبها شخص واحد في الواتساب:\n"
        f"{lines}\n\n"
        "اكتب وصف لأسلوبه في 8 أسطر قصيرة بالعربي: طول الرسالة، اللهجة، التحية، "
        "الكلمات اللي يكررها، الإيموجي، علامات الترقيم، وكيف يعتذر أو يأجل. "
        "اكتب الوصف بس بدون مقدمة."
    )


def has_numbers(text):
    return any(character.isdigit() for character in text)


def pick_examples(my_messages):
    picked = []
    for text in reversed(my_messages):
        if text not in picked and len(text) <= 120 and not has_numbers(text):
            picked.append(text)
    return picked[:EXAMPLE_LIMIT]


async def learn_my_style(model):
    my_messages = await collect_my_messages()
    if not my_messages:
        return save_whatsapp_settings({"style_notes": "", "style_examples": []})
    style_notes = await ask_model_for_text(model, build_style_prompt(my_messages))
    changes = {"style_notes": style_notes, "style_examples": pick_examples(my_messages)}
    return save_whatsapp_settings(changes)
