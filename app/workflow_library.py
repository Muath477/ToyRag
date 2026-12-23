import json
import os
import re
import threading

from app.save_json import save_json
from app.taken_name import TakenNameError
from app.workflow_form import NAME_PATTERN, WorkflowError

STEP_TEXT_FIELDS = ("agent", "model", "task")
workflows_lock = threading.Lock()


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


def save_my_workflow(my_workflows_folder, workflow, built_in_names, replace):
    if workflow["name"] in built_in_names:
        raise WorkflowError("فيه ورك فلو جاهز بهذا الاسم. اختر اسم ثاني.")
    workflow_path = os.path.join(my_workflows_folder, f"{workflow['name']}.json")
    with workflows_lock:
        if not replace and read_workflow_file(workflow_path, True):
            raise TakenNameError()
        save_json(workflow_path, workflow)
    return {"name": workflow["name"]}


def delete_my_workflow(my_workflows_folder, name):
    if not re.fullmatch(NAME_PATTERN, name):
        return
    workflow_path = os.path.join(my_workflows_folder, f"{name}.json")
    if os.path.isfile(workflow_path):
        os.remove(workflow_path)
