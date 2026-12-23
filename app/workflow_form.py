import re

NAME_PATTERN = r"[a-z0-9][a-z0-9-]{1,39}"


class WorkflowError(Exception):
    pass


def read_text_field(form, field):
    value = form.get(field, "")
    if not isinstance(value, str):
        raise WorkflowError(f"خانة {field} لازم تكون نص.")
    return value.strip()


def read_step_servers(step, known_servers):
    servers = step.get("mcp", [])
    if not isinstance(servers, list) or not all(isinstance(name, str) for name in servers):
        raise WorkflowError("اختر سيرفرات MCP من القائمة.")
    server_names = [name.strip() for name in servers]
    for server_name in server_names:
        if server_name not in known_servers:
            raise WorkflowError(f"سيرفر MCP مو موجود: {server_name}")
    return server_names


def clean_step(step, known_names):
    if not isinstance(step, dict):
        raise WorkflowError("فيه خطوة مكتوبة غلط. احذفها وأضفها من جديد.")
    agent = read_text_field(step, "agent")
    if agent not in known_names["agents"]:
        raise WorkflowError(f"الوكيل غير موجود: {agent or '-'}")
    servers = read_step_servers(step, known_names["servers"])
    model = read_text_field(step, "model")
    if model and model not in known_names["models"]:
        raise WorkflowError(f"الموديل غير موجود: {model}")
    return {"agent": agent, "model": model, "mcp": servers, "task": read_text_field(step, "task")}


def clean_workflow(form, known_names):
    name = read_text_field(form, "name")
    if not re.fullmatch(NAME_PATTERN, name):
        raise WorkflowError("اكتب الاسم بحروف إنجليزية صغيرة وأرقام و - من 2 إلى 40 حرف، مثل my-report.")
    steps = form.get("steps")
    if not isinstance(steps, list) or not steps:
        raise WorkflowError("أضف خطوة وحدة على الأقل.")
    cleaned_steps = [clean_step(step, known_names) for step in steps]
    description = " ".join(read_text_field(form, "description").split())
    return {"name": name, "description": description, "steps": cleaned_steps}
