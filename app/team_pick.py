import re
import sys

from app import settings
from app.agent_library import list_agents
from app.arabic_text import normalize_text, pick_search_words
from app.goose_chat import start_goose_chat

SHORTLIST_SIZE = 30
FILLER_WORDS = {"افضل", "احسن", "طريقه", "ممكن", "سوي", "اكتب", "لي", "best", "please", "want"}
TEAM_COMMAND = re.compile(r"^@teams?\s+agents\s*=\s*(\d+)(?:\s+|$)", re.IGNORECASE)


class QuietListener:
    def __init__(self):
        self.reply_parts = []

    async def on_text(self, text):
        self.reply_parts.append(text)

    async def on_tool(self, tool_update):
        return None

    async def on_permission(self, permission_request):
        return None


def read_team_command(user_text):
    match = TEAM_COMMAND.match(user_text)
    if not match:
        return 0, user_text
    return read_team_size(match.group(1)), user_text[match.end():]


def read_team_size(digits):
    try:
        team_size = int(digits)
    except ValueError:
        return sys.maxsize
    return max(team_size, 1)


def write_agent_line(card, user_text, shortlist_names):
    if card["name"] in shortlist_names and count_shared_words(card, user_text):
        return f"{card['name']}: {card['description']}"
    return card["name"]


def build_pick_prompt(user_text, agent_cards, team_size):
    ranked_cards = rank_by_shared_words(agent_cards, user_text)
    shortlist_names = {card["name"] for card in ranked_cards[:max(SHORTLIST_SIZE, team_size * 2)]}
    agent_lines = "\n".join(write_agent_line(card, user_text, shortlist_names) for card in ranked_cards)
    return (
        f"Pick the {team_size} agents from the list that fit this request best. "
        "Reply with their names only, one per line. Do not call any tool.\n\n"
        f"<request>\n{user_text}\n</request>\n\n<agents>\n{agent_lines}\n</agents>"
    )


def read_picked_names(reply_text, agent_cards, picked_names):
    known_names = {card["name"] for card in agent_cards}
    for word in re.findall(r"[\w:.-]+", reply_text):
        name = word.strip(".")
        if name in known_names and name not in picked_names:
            picked_names.append(name)
    return picked_names


def drop_article(word):
    return word.removeprefix("ال") if len(word) > 4 else word


def count_shared_words(card, user_text):
    request_words = {drop_article(word) for word in pick_search_words(user_text)} - FILLER_WORDS
    card_text = normalize_text(f"{card['name']} {card['category']} {card['description']}")
    card_words = {drop_article(word) for word in re.findall(r"\w+", card_text)}
    return len(request_words & card_words)


def rank_by_shared_words(agent_cards, user_text):
    return sorted(agent_cards, key=lambda card: -count_shared_words(card, user_text))


def fill_by_shared_words(picked_names, agent_cards, user_text, team_size):
    for card in rank_by_shared_words(agent_cards, user_text):
        if len(picked_names) >= team_size:
            break
        if card["name"] not in picked_names:
            picked_names.append(card["name"])
    return picked_names[:team_size]


async def ask_model_to_pick(model, user_text, agent_cards, team_size):
    chat = await start_goose_chat(model, [])
    listener = QuietListener()
    try:
        await chat.ask(build_pick_prompt(user_text, agent_cards, team_size), listener)
    finally:
        await chat.stop()
    return "".join(listener.reply_parts)


async def pick_team(model, request):
    agents_folder = settings.AGENTS_FOLDER
    agent_cards = list_agents(agents_folder, settings.PLUGINS_FOLDER, settings.MY_AGENTS_FOLDER)
    picked_names = list(request["agents"])
    team_size = request["team_size"]
    if len(picked_names) < team_size:
        reply_text = await ask_model_to_pick(model, request["text"], agent_cards, team_size)
        picked_names = read_picked_names(reply_text, agent_cards, picked_names)
    return fill_by_shared_words(picked_names, agent_cards, request["text"], team_size)
