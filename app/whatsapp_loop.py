import asyncio

from app import settings
from app.goose_chat import GooseError
from app.mcp_client import McpClientError
from app.model_choices import find_model, list_chat_models
from app.whatsapp_hours import current_time, is_reply_time, local_now
from app.whatsapp_link import open_whatsapp
from app.whatsapp_reply import reply_to_new_messages, utc_text
from app.whatsapp_store import load_whatsapp_settings

CHECK_PROBLEMS = (McpClientError, GooseError, OSError, ValueError, TypeError, KeyError)
loop_state = {"last_check": "", "problem": ""}


async def find_chosen_model(whatsapp_settings):
    model_id = whatsapp_settings["model"] or whatsapp_settings["chat_model"]
    model = find_model(await list_chat_models(), model_id)
    if model is None:
        raise McpClientError("اختر موديل يرد على الواتساب")
    return model


async def check_once():
    whatsapp_settings = load_whatsapp_settings()
    if not whatsapp_settings["enabled"]:
        return
    await open_whatsapp()
    if not is_reply_time(whatsapp_settings, local_now(int(whatsapp_settings["utc_offset_minutes"]))):
        return
    model = await find_chosen_model(whatsapp_settings)
    await reply_to_new_messages(whatsapp_settings, model)


async def keep_checking():
    while True:
        try:
            await check_once()
            loop_state["problem"] = ""
        except CHECK_PROBLEMS as problem:
            loop_state["problem"] = str(problem)
        loop_state["last_check"] = utc_text(current_time())
        await asyncio.sleep(settings.WHATSAPP_CHECK_SECONDS)
