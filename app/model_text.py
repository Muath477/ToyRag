from app.goose_chat import start_goose_chat
from app.team_pick import QuietListener


async def ask_model_for_text(model, prompt_text):
    chat = await start_goose_chat(model, [])
    listener = QuietListener()
    try:
        await chat.ask(prompt_text, listener)
    finally:
        await chat.stop()
    return "".join(listener.reply_parts).strip()
