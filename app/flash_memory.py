from app import settings
from app.account_memory import remember_learned
from app.goose_chat import GooseError, start_goose_chat
from app.mcp_client import McpClientError
from app.team_pick import QuietListener

LEARN_PROBLEMS = (GooseError, McpClientError, OSError, ValueError, TypeError, KeyError)

MIN_TEXT_LENGTH = 12
MOST_FACTS = 3
NOTHING_WORDS = ("لا شيء", "لاشيء", "nothing", "none")
LEARN_PROMPT = (
    "Read this exchange and write only what is worth remembering about the user in later chats: "
    "his name, his work, his city, the tools he uses, how he likes answers, what he is building. "
    "One short Arabic line for each, three lines at most, no numbering. "
    "Only what he said about himself. Nothing he merely asked about, no guesses, no facts about the world. "
    "Write «لا شيء» on its own line if there is nothing worth keeping. Do not call any tool."
)


def worth_learning(user_text):
    return len(" ".join(str(user_text).split())) >= MIN_TEXT_LENGTH


def build_learn_prompt(user_text, reply_text):
    return (
        f"{LEARN_PROMPT}\n\n<exchange>\nUser: {user_text}\n\nAssistant: {reply_text}\n</exchange>"
    )


def is_nothing(line):
    lowered = line.casefold()
    return any(word in lowered for word in NOTHING_WORDS)


def read_facts(reply_text):
    facts = []
    for line in str(reply_text).splitlines():
        line = line.strip().lstrip("-•*0123456789. ").strip()
        if line and not is_nothing(line) and line not in facts:
            facts.append(line)
    return facts[:MOST_FACTS]


async def ask_model_to_learn(model, user_text, reply_text):
    chat = await start_goose_chat(model, [])
    listener = QuietListener()
    try:
        await chat.ask(build_learn_prompt(user_text, reply_text), listener)
    finally:
        await chat.stop()
    return "".join(listener.reply_parts)


async def learn_from_exchange(model, account, user_text, reply_text):
    if not settings.FLASH_MEMORY_ON or not worth_learning(user_text) or not reply_text.strip():
        return []
    reply = await ask_model_to_learn(model, user_text, reply_text)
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
