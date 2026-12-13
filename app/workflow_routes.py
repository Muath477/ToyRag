import os

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app import settings
from app.agent_library import list_agents
from app.mcp_servers import read_mcp_servers
from app.workflow_library import WorkflowError, clean_workflow, delete_my_workflow
from app.workflow_library import list_workflows, read_folder_workflows, save_my_workflow

workflow_router = APIRouter()


def find_known_names():
    folders = [settings.AGENTS_FOLDER, settings.PLUGINS_FOLDER, settings.MY_AGENTS_FOLDER]
    known_agents = {agent["name"] for agent in list_agents(*folders)}
    known_servers = {server["name"] for server in read_mcp_servers(settings.MCP_SERVERS_FILE)}
    return known_agents, known_servers


@workflow_router.get("/workflows")
def workflows_page():
    return FileResponse(os.path.join(settings.WEB_FOLDER, "workflows.html"))


@workflow_router.get("/api/workflows")
def get_workflows():
    return list_workflows(settings.WORKFLOWS_FOLDER, settings.MY_WORKFLOWS_FOLDER)


@workflow_router.post("/api/workflows")
def make_workflow(form: dict):
    built_in = read_folder_workflows(settings.WORKFLOWS_FOLDER, False)
    built_in_names = {workflow["name"] for workflow in built_in}
    try:
        workflow = clean_workflow(form, *find_known_names())
        return save_my_workflow(settings.MY_WORKFLOWS_FOLDER, workflow, built_in_names)
    except WorkflowError as problem:
        raise HTTPException(status_code=400, detail=str(problem))


@workflow_router.delete("/api/workflows/{workflow_name}")
def remove_workflow(workflow_name: str):
    delete_my_workflow(settings.MY_WORKFLOWS_FOLDER, workflow_name)
    return {"deleted": workflow_name}
