from app import settings
from app.chat_history import load_messages
from app.chat_prompt import build_prompt
from app.mcp_servers import make_session_servers

MERGE_TITLE = "الرد المجمّع"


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
    mcp_servers = make_session_servers(settings.MCP_SERVERS_FILE)
    team_answers = []
    for agent_name in request["agents"]:
        await connection.on_text(write_section_title(f"@{agent_name}", not team_answers))
        prompt_text = build_prompt(request["text"], request["skill"], agent_name, earlier_messages)
        answer_text = await connection.ask_fresh(model, prompt_text, mcp_servers)
        team_answers.append((agent_name, answer_text))
    await connection.on_text(write_section_title(MERGE_TITLE, False))
    await connection.ask_fresh(model, build_merge_prompt(request["text"], team_answers), [])
    await connection.close()
