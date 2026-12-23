import asyncio

from app.whatsapp_hours import current_time, write_reply_hours
from app.whatsapp_link import open_whatsapp, read_login_state, unlink_whatsapp
from app.whatsapp_loop import find_chosen_model, loop_state
from app.whatsapp_reply import utc_text
from app.whatsapp_store import load_report, load_whatsapp_settings, save_whatsapp_settings
from app.whatsapp_style import learn_my_style

CODE_WAIT_SECONDS = 20
UNLINKED = (
    "فصلت الواتساب من Toyrag ووقفت الرد الآلي. "
    "عشان يختفي من جوالك: افتح واتساب، ثم الأجهزة المرتبطة، واحذف الجهاز."
)
SETTING_NAMES = ("enabled", "start_hour", "end_hour", "model", "instructions", "say_it_is_automatic", "automatic_note")


async def connect_whatsapp(arguments):
    await open_whatsapp()
    for _ in range(CODE_WAIT_SECONDS * 2):
        login = read_login_state()
        if login["connected"]:
            return "الواتساب مربوط وجاهز."
        if login["code"]:
            return "طلع كود QR في المحادثة. افتح واتساب في جوالك، ثم الأجهزة المرتبطة، ثم ربط جهاز، وامسح الكود."
        await asyncio.sleep(0.5)
    return "ما طلع كود الربط للحين. جرّب مرة ثانية بعد دقيقة."


async def disconnect_whatsapp(arguments):
    save_whatsapp_settings({"enabled": False})
    await unlink_whatsapp()
    return UNLINKED


async def learn_whatsapp_style(arguments):
    model = await find_chosen_model(load_whatsapp_settings())
    learned = await learn_my_style(model)
    if not learned["style_notes"]:
        return "ما لقيت رسائل منك أتعلم منها. تأكد إن الواتساب مربوط وفيه محادثات."
    return "تعلمت أسلوبك:\n" + learned["style_notes"]


def check_hour(value):
    if not isinstance(value, int) or isinstance(value, bool) or not 0 <= value <= 23:
        raise ValueError("الساعة لازم تكون رقم من 0 إلى 23")
    return value


def read_setting_changes(arguments):
    changes = {name: arguments[name] for name in SETTING_NAMES if name in arguments}
    for name in ("start_hour", "end_hour"):
        if name in changes:
            check_hour(changes[name])
    for name in ("model", "instructions", "automatic_note"):
        if name in changes:
            changes[name] = str(changes[name])[:3000]
    if changes.get("enabled") and not load_whatsapp_settings()["enabled"]:
        changes["enabled_at"] = utc_text(current_time())
    return changes


def describe_settings(whatsapp_settings):
    lines = [
        "الرد الآلي: " + ("شغّال" if whatsapp_settings["enabled"] else "طافي"),
        f"الساعات: {write_reply_hours(whatsapp_settings)} بتوقيت الرياض",
        "الموديل: " + (whatsapp_settings["model"] or whatsapp_settings["chat_model"] or "ما انختار"),
        "ملاحظة الرد الآلي: " + (whatsapp_settings["automatic_note"] if whatsapp_settings["say_it_is_automatic"] else "طافية"),
        "تعليماتك: " + (whatsapp_settings["instructions"] or "ما فيه"),
    ]
    if loop_state["problem"]:
        lines.append("آخر مشكلة: " + loop_state["problem"])
    return "\n".join(lines)


async def set_whatsapp_auto_reply(arguments):
    changes = read_setting_changes(arguments)
    if changes.get("enabled") and not read_login_state()["connected"]:
        return "اربط الواتساب أول، وبعدها شغّل الرد الآلي."
    return describe_settings(save_whatsapp_settings(changes))


async def show_whatsapp_report(arguments):
    limit = arguments.get("limit", 10)
    entries = load_report()[: max(1, min(int(limit), 50))]
    if not entries:
        return "ما رد على أحد للحين."
    lines = []
    for entry in entries:
        state = "انرسل" if entry.get("sent") else "ما انرسل"
        lines.append(f"{entry['time']} | {entry['chat_name']} | {entry['their_message']} ← {entry['reply']} ({state})")
    return "\n".join(lines)
