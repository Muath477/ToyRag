import re

from app import settings
from app.account_memory import remember_learned
from app.goose_chat import GooseError, start_goose_chat
from app.mcp_client import McpClientError
from app.team_pick import QuietListener

LEARN_PROBLEMS = (GooseError, McpClientError, OSError, ValueError, TypeError, KeyError)

MIN_TEXT_LENGTH = 12
MOST_FACTS = 3
FACT_LINE = re.compile(r"^[\W\d]*معلوم[ةه]\s*\d*\s*[:：]\W*(.+)$")
NOTHING_LINE = re.compile(
    r"(?:لا ?(?:شيء|شي|يوجد|توجد|تتوفر|معلومات)|ما فيه? ?(?:شيء|شي|معلومات)|ليس هناك|"
    r"لم يذكر|ما ذكر|غير (?:معروف|مذكور)|المستخدم سأل|سأل عن|do not|error|sorry)\b",
    re.IGNORECASE,
)
LEARN_PROMPT = (
    "Read this message and write only what is worth remembering about the user in later chats: "
    "his name, his work, his city, the tools he uses, how he likes answers, what he is building. "
    "One short Arabic line for each, three lines at most. Start every line with «معلومة:», "
    "like «معلومة: يشتغل محاسب». "
    "Only what he said about himself. Nothing he merely asked about, no guesses, no facts about the world. "
    "Write only «لا شيء» if there is nothing worth keeping. Do not call any tool."
)


def worth_learning(user_text):
    return len(" ".join(str(user_text).split())) >= MIN_TEXT_LENGTH


def build_learn_prompt(user_text):
    return f"{LEARN_PROMPT}\n\n<message>\n{user_text}\n</message>"


def says_nothing(fact):
    return fact.endswith(":") or NOTHING_LINE.match(fact) is not None


def is_junk(fact):
    has_arabic = re.search("[ء-ي]", fact) is not None
    return not has_arabic or says_nothing(fact)


def read_facts(reply_text):
    facts = []
    for line in str(reply_text).splitlines():
        found = FACT_LINE.match(line.strip())
        fact = found.group(1).strip("*» ") if found else ""
        if fact and not is_junk(fact) and fact not in facts:
            facts.append(fact)
    return facts[:MOST_FACTS]


async def ask_model_to_learn(model, user_text):
    chat = await start_goose_chat(model, [])
    listener = QuietListener()
    try:
        await chat.ask(build_learn_prompt(user_text), listener)
    finally:
        await chat.stop()
    return "".join(listener.reply_parts)


async def learn_from_exchange(model, account, user_text, reply_text):
    if not settings.FLASH_MEMORY_ON or not worth_learning(user_text) or not reply_text.strip():
        return []
    reply = await ask_model_to_learn(model, user_text)
    saved = []
    for fact in read_facts(reply):
        memory = remember_learned(settings.MEMORY_FILE, account, fact)
        if memory:
            saved.append(memory)
    return saved


async def learn_quietly(model, account, user_text, reply_text):
    try:
        return await learn_from_exchange(model, account, user_text, reply_text)
    except LEARN_PROBLEMS:
        return []
