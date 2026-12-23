import re

from app import settings
from app.chat_history import messages_before_now
from app.chat_prompt import build_prompt
from app.model_choices import find_model, list_chat_models
from app.session_servers import pick_session_servers
from app.team_run import write_section_title
from app.workflow_library import NAME_PATTERN, list_workflows

WORKFLOW_COMMAND = re.compile(rf"^#({NAME_PATTERN})(?:\s+|$)")
NO_QUESTIONS = "Do not ask questions in this step. If something is missing, assume it and say so in one line."


def read_workflow_command(user_text):
    match = WORKFLOW_COMMAND.match(user_text)
    if not match:
        return "", user_text
    return match.group(1), user_text[match.end():]


def pick_step_servers(all_servers, server_names):
    step_servers = [server for server in all_servers if server["name"] in server_names]
    found_names = {server["name"] for server in step_servers}
    for server_name in server_names:
        if server_name not in found_names:
            raise ValueError(f"سيرفر MCP مو موجود: {server_name}")
    return step_servers


def pick_step_model(chat_model, models, model_id):
    if not model_id:
        return chat_model
    model = find_model(models, model_id)
    if model is None:
        raise ValueError(f"الموديل غير موجود: {model_id}")
    return model


def write_step_input(user_text, step, previous_result):
    parts = [NO_QUESTIONS]
    if step["task"]:
        parts.append(f"Your part in this workflow: {step['task']}")
    if previous_result:
        parts.append(f"<previous_step_result>\n{previous_result}\n</previous_step_result>")
    parts.append(user_text)
    return "\n\n".join(parts)


def find_workflow(workflow_name):
    for workflow in list_workflows(settings.WORKFLOWS_FOLDER, settings.MY_WORKFLOWS_FOLDER):
        if workflow["name"] == workflow_name:
            return workflow
    raise ValueError(f"الورك فلو غير موجود: {workflow_name}")


async def plan_steps(chat_model, steps, account):
    models = await list_chat_models()
    all_servers = pick_session_servers(account)
    planned_steps = []
    for step in steps:
        model = pick_step_model(chat_model, models, step["model"])
        planned_steps.append((step, model, pick_step_servers(all_servers, step["mcp"])))
    return planned_steps


async def run_workflow(connection, chat_model, request):
    workflow = find_workflow(request["workflow"])
    if not request["text"].strip():
        raise ValueError(f"اكتب طلبك بعد #{workflow['name']}")
    planned_steps = await plan_steps(chat_model, workflow["steps"], request["account"])
    earlier_messages = messages_before_now(settings.HISTORY_FILE, request["chat_id"], request["account"])
    previous_result = ""
    for number, (step, model, mcp_servers) in enumerate(planned_steps, start=1):
        step_title = f"{number}. @{step['agent']} · {model['id']}"
        await connection.on_text(write_section_title(step_title, number == 1))
        step_input = write_step_input(request["text"], step, previous_result)
        prompt_text = build_prompt(step_input, request["skill"], step["agent"], earlier_messages, mcp_servers)
        previous_result = await connection.ask_fresh(model, prompt_text, mcp_servers)
    await connection.close()
