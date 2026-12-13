import json
import os
import re

NAME_PATTERN = r"[a-z0-9][a-z0-9-]{1,39}"
STEP_TEXT_FIELDS = ("agent", "model", "task")


class WorkflowError(Exception):
    pass


def is_saved_step(step):
    if not isinstance(step, dict) or not isinstance(step.get("mcp"), list):
        return False
    if not all(isinstance(server, str) for server in step["mcp"]):
        return False
    return all(isinstance(step.get(field), str) for field in STEP_TEXT_FIELDS)


def is_saved_workflow(workflow):
    if not isinstance(workflow, dict) or not isinstance(workflow.get("steps"), list):
        return False
    for field in ("name", "description"):
        if not isinstance(workflow.get(field), str):
            return False
    return bool(workflow["steps"]) and all(is_saved_step(step) for step in workflow["steps"])


def read_workflow_file(workflow_path, is_mine):
    try:
        with open(workflow_path, encoding="utf-8") as workflow_file:
            workflow = json.load(workflow_file)
    except (OSError, ValueError):
        return None
    if not is_saved_workflow(workflow):
        return None
    workflow["mine"] = is_mine
    return workflow


def read_folder_workflows(folder, is_mine):
    if not os.path.isdir(folder):
        return []
    workflows = []
    for file_name in sorted(os.listdir(folder)):
        if file_name.endswith(".json"):
            workflow = read_workflow_file(os.path.join(folder, file_name), is_mine)
            if workflow:
                workflows.append(workflow)
    return workflows


def list_workflows(workflows_folder, my_workflows_folder):
    built_in = read_folder_workflows(workflows_folder, False)
    return built_in + read_folder_workflows(my_workflows_folder, True)


def read_text_field(form, field):
    value = form.get(field, "")
    if not isinstance(value, str):
        raise WorkflowError(f"{field} must be text")
    return value.strip()


def read_step_servers(step, known_servers):
    servers = step.get("mcp", [])
    if not isinstance(servers, list) or not all(isinstance(name, str) for name in servers):
        raise WorkflowError("mcp must be a list of server names")
    server_names = [name.strip() for name in servers]
    for server_name in server_names:
        if server_name not in known_servers:
            raise WorkflowError(f"خادم MCP غير موجود: {server_name}")
    return server_names


def clean_step(step, known_names):
    if not isinstance(step, dict):
        raise WorkflowError("each step must be an object")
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
        raise WorkflowError("name must be 2 to 40 small English letters, numbers or -")
    steps = form.get("steps")
    if not isinstance(steps, list) or not steps:
        raise WorkflowError("a workflow needs at least one step")
    cleaned_steps = [clean_step(step, known_names) for step in steps]
    description = " ".join(read_text_field(form, "description").split())
    return {"name": name, "description": description, "steps": cleaned_steps}


def save_my_workflow(my_workflows_folder, workflow, built_in_names):
    if workflow["name"] in built_in_names:
        raise WorkflowError("a built-in workflow already has this name")
    os.makedirs(my_workflows_folder, exist_ok=True)
    workflow_path = os.path.join(my_workflows_folder, f"{workflow['name']}.json")
    with open(workflow_path, "w", encoding="utf-8") as workflow_file:
        json.dump(workflow, workflow_file, ensure_ascii=False, indent=2)
    return {"name": workflow["name"]}


def delete_my_workflow(my_workflows_folder, name):
    if not re.fullmatch(NAME_PATTERN, name):
        return
    workflow_path = os.path.join(my_workflows_folder, f"{name}.json")
    if os.path.isfile(workflow_path):
        os.remove(workflow_path)
