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
            workflows += [workflow] if workflow else []
    return workflows


def list_workflows(workflows_folder, my_workflows_folder):
    built_in = read_folder_workflows(workflows_folder, False)
    return built_in + read_folder_workflows(my_workflows_folder, True)


def load_workflow(workflows_folder, my_workflows_folder, name):
    for workflow in list_workflows(workflows_folder, my_workflows_folder):
        if workflow["name"] == name:
            return workflow
    return None


def clean_step(step, known_agents, known_servers):
    agent = str(step.get("agent", "")).strip()
    if agent not in known_agents:
        raise WorkflowError(f"agent not found: {agent or '-'}")
    servers = [str(server).strip() for server in step.get("mcp", [])]
    for server in servers:
        if server not in known_servers:
            raise WorkflowError(f"MCP server not found: {server}")
    model = str(step.get("model", "")).strip()
    task = str(step.get("task", "")).strip()
    return {"agent": agent, "model": model, "mcp": servers, "task": task}


def clean_workflow(form, known_agents, known_servers):
    name = str(form.get("name", "")).strip()
    if not re.fullmatch(NAME_PATTERN, name):
        raise WorkflowError("name must be 2 to 40 small English letters, numbers or -")
    steps = form.get("steps")
    if not isinstance(steps, list) or not steps:
        raise WorkflowError("a workflow needs at least one step")
    cleaned_steps = [clean_step(step, known_agents, known_servers) for step in steps]
    description = " ".join(str(form.get("description", "")).split())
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
