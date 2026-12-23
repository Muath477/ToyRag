from fastapi import APIRouter, HTTPException

from app import settings
from app.agent_library import list_agents
from app.mcp_servers import read_mcp_servers
from app.model_choices import list_chat_models
from app.react_pages import react_page
from app.taken_name import TakenNameError
from app.workflow_form import WorkflowError, clean_workflow
from app.workflow_library import delete_my_workflow, list_workflows, read_folder_workflows, save_my_workflow

workflow_router = APIRouter()


async def find_known_names():
    folders = [settings.AGENTS_FOLDER, settings.PLUGINS_FOLDER, settings.MY_AGENTS_FOLDER]
    models = await list_chat_models()
    return {
        "agents": {agent["name"] for agent in list_agents(*folders)},
        "servers": {server["name"] for server in read_mcp_servers(settings.MCP_SERVERS_FILE)},
        "models": {model["id"] for model in models},
    }


@workflow_router.get("/workflows")
def workflows_page():
    return react_page()


@workflow_router.get("/api/workflows")
def get_workflows():
    return list_workflows(settings.WORKFLOWS_FOLDER, settings.MY_WORKFLOWS_FOLDER)


@workflow_router.post("/api/workflows")
async def make_workflow(form: dict):
    built_in = read_folder_workflows(settings.WORKFLOWS_FOLDER, False)
    built_in_names = {workflow["name"] for workflow in built_in}
    known_names = await find_known_names()
    try:
        workflow = clean_workflow(form, known_names)
        replace = form.get("replace") is True
        return save_my_workflow(settings.MY_WORKFLOWS_FOLDER, workflow, built_in_names, replace)
    except WorkflowError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    except TakenNameError as problem:
        raise HTTPException(status_code=409, detail=str(problem))


@workflow_router.delete("/api/workflows/{workflow_name}")
def remove_workflow(workflow_name: str):
    delete_my_workflow(settings.MY_WORKFLOWS_FOLDER, workflow_name)
    return {"deleted": workflow_name}
