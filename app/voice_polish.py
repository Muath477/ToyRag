from app.goose_chat import start_goose_chat
from app.team_pick import QuietListener

TIDY_PROMPT = (
    "Below is a voice note written out word for word. Write it the way the speaker would have "
    "typed it himself. Keep his own words, his dialect and his meaning. "
    "Take out the hesitations (آآ، أمم، يعني، طبعاً) and the false starts he repeated. "
    "Join the run-on speech into clean sentences and punctuate them. "
    "Add nothing of your own, do not answer him, do not explain. "
    "Reply with the cleaned text only. Do not call any tool."
)


def build_tidy_prompt(raw_text):
    return f"{TIDY_PROMPT}\n\n<voice_note>\n{raw_text}\n</voice_note>"


def keep_longest(raw_text, tidy_text):
    tidy_text = tidy_text.strip()
    if not tidy_text or len(tidy_text) < len(raw_text) / 3:
        return raw_text
    return tidy_text


async def tidy_voice_text(model, raw_text):
    if model is None or not raw_text.strip():
        return raw_text
    chat = await start_goose_chat(model, [])
    listener = QuietListener()
    try:
        await chat.ask(build_tidy_prompt(raw_text), listener)
    finally:
        await chat.stop()
    return keep_longest(raw_text, "".join(listener.reply_parts))
