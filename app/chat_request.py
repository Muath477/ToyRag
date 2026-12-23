from app import settings
from app.attached_files import read_file_ids
from app.chat_knowledge import look_up_sources
from app.chat_mentions import name_mentions, read_chat_mentions
from app.source_prompt import shown_sources, write_sources_block
from app.team_pick import pick_team, read_team_command
from app.team_run import run_team
from app.workflow_run import read_workflow_command, run_workflow


def read_agent_names(message):
    names = message.get("agents")
    if not isinstance(names, list):
        names = [message.get("agent")]
    agent_names = []
    for name in names:
        name = str(name or "").strip()
        if name and name not in agent_names:
            agent_names.append(name)
    return agent_names


def write_shown_text(user_text, skill_name, agent_names, account):
    user_text = name_mentions(settings.HISTORY_FILE, user_text, account)
    shown_text = f"/{skill_name} {user_text}" if skill_name else user_text
    agent_tags = " ".join(f"@{name}" for name in agent_names)
    return f"{agent_tags} {shown_text}" if agent_tags else shown_text


def read_request(message):
    typed_text = str(message.get("text", ""))
    workflow_name, user_text = read_workflow_command(typed_text)
    team_size, user_text = read_team_command(user_text)
    chat_ids, user_text = read_chat_mentions(user_text)
    skill_name = str(message.get("skill") or "")
    agent_names = read_agent_names(message)
    account = str(message.get("account") or "")
    return {
        "text": user_text,
        "shown_text": write_shown_text(typed_text, skill_name, agent_names, account),
        "skill": skill_name,
        "agents": agent_names,
        "team_size": team_size,
        "chats": chat_ids,
        "files": read_file_ids(message),
        "workflow": workflow_name,
        "account": account,
    }


def write_team_line(agent_names):
    agent_tags = "، ".join(f"@{name}" for name in agent_names)
    return f"الفريق: {agent_tags}\n\n"


async def add_attached_text(connection, request):
    sources = await look_up_sources(connection.account, request) if request["files"] else []
    if not sources or not request["text"].strip():
        return request
    request["sources"] = sources
    await connection.send({"type": "sources", "items": shown_sources(sources)})
    return {**request, "text": f"{write_sources_block(sources)}\n\n{request['text']}"}


async def run_request(connection, model, request):
    if request["workflow"]:
        await run_workflow(connection, model, await add_attached_text(connection, request))
        return
    if request["team_size"]:
        request["agents"] = await pick_team(model, request)
        await connection.on_text(write_team_line(request["agents"]))
    if len(request["agents"]) > 1:
        await run_team(connection, model, await add_attached_text(connection, request))
    else:
        await connection.answer_alone(model, request)
