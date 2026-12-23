from app import settings
from app.chat_history import messages_before_now
from app.chat_prompt import build_prompt
from app.goose_chat import GooseError
from app.session_servers import pick_session_servers
from app.voice_rules import add_voice_to_prompt

MERGE_TITLE = "الرد المجمّع"
AGENT_FAILED_TEXT = "تعذّر رد هذا الوكيل"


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


async def ask_team_agent(connection, model, prompt_text, mcp_servers):
    try:
        return await connection.ask_fresh(model, prompt_text, mcp_servers)
    except GooseError as problem:
        await connection.on_text(f"{AGENT_FAILED_TEXT}: {problem}")
        return None


async def run_team(connection, model, request):
    earlier_messages = messages_before_now(settings.HISTORY_FILE, request["chat_id"], request["account"])
    mcp_servers = pick_session_servers(request["account"])
    team_answers = []
    for number, agent_name in enumerate(request["agents"]):
        await connection.on_text(write_section_title(f"@{agent_name}", number == 0))
        prompt_text = build_prompt(request["text"], request["skill"], agent_name, earlier_messages, mcp_servers)
        answer_text = await ask_team_agent(connection, model, prompt_text, mcp_servers)
        if answer_text is not None:
            team_answers.append((agent_name, answer_text))
    if not team_answers:
        raise GooseError("ما قدر ولا وكيل في الفريق يرد")
    await connection.on_text(write_section_title(MERGE_TITLE, False))
    merge_prompt = add_voice_to_prompt(build_merge_prompt(request["text"], team_answers))
    await connection.ask_fresh(model, merge_prompt, [])
    await connection.close()
