from app import settings
from app.chat_history import load_messages
from app.chat_prompt import build_prompt
from app.team_pick import MAX_TEAM_SIZE, read_team_command

MERGE_TITLE = "الرد المجمّع"


def read_agent_names(message):
    names = message.get("agents")
    if not isinstance(names, list):
        names = [message.get("agent")]
    agent_names = []
    for name in names:
        name = str(name or "").strip()
        if name and name not in agent_names:
            agent_names.append(name)
    return agent_names[:MAX_TEAM_SIZE]


def read_request(message):
    typed_text = str(message.get("text", ""))
    team_size, user_text = read_team_command(typed_text)
    skill_name = str(message.get("skill") or "")
    agent_names = read_agent_names(message)
    return {
        "text": user_text,
        "shown_text": write_shown_text(typed_text, skill_name, agent_names),
        "skill": skill_name,
        "agents": agent_names,
        "team_size": team_size,
    }


def write_shown_text(user_text, skill_name, agent_names):
    shown_text = f"/{skill_name} {user_text}" if skill_name else user_text
    agent_tags = " ".join(f"@{name}" for name in agent_names)
    return f"{agent_tags} {shown_text}" if agent_tags else shown_text


def write_section_title(title, is_first):
    spacing = "" if is_first else "\n\n"
    return f"{spacing}— {title} —\n"


def build_merge_prompt(user_text, team_answers):
    answer_blocks = []
    for agent_name, answer_text in team_answers:
        answer_blocks.append(f'<answer agent="{agent_name}">\n{answer_text}\n</answer>')
    return (
        "Several agents answered the same request. Write one final reply that keeps "
        "the useful points, removes repeats and says where they disagree. "
        "Reply in the user's language. Do not call any tool.\n\n"
        f"<request>\n{user_text}\n</request>\n\n" + "\n\n".join(answer_blocks)
    )


async def run_team(connection, model, request):
    earlier_messages = load_messages(settings.HISTORY_FILE, request["chat_id"])
    team_answers = []
    for agent_name in request["agents"]:
        await connection.on_text(write_section_title(f"@{agent_name}", not team_answers))
        prompt_text = build_prompt(request["text"], request["skill"], agent_name, earlier_messages)
        team_answers.append((agent_name, await connection.ask_fresh(model, prompt_text)))
    await connection.on_text(write_section_title(MERGE_TITLE, False))
    await connection.ask_fresh(model, build_merge_prompt(request["text"], team_answers))
    await connection.close()
