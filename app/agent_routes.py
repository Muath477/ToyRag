from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app import settings
from app.agent_library import find_my_agents, list_agents
from app.agent_maker import AgentMakerError, clean_agent_form, delete_my_agent, save_my_agent
from app.react_pages import react_page
from app.taken_name import TakenNameError

agent_router = APIRouter()


class AgentForm(BaseModel):
    name: str
    description: str
    tools: list[str]
    instructions: str
    replace: bool = False


def find_taken_names():
    agents = list_agents(settings.AGENTS_FOLDER, settings.PLUGINS_FOLDER)
    return {agent["name"] for agent in agents}


@agent_router.get("/agents")
def agents_page():
    return react_page()


@agent_router.get("/api/my-agents")
def get_my_agents():
    return find_my_agents(settings.MY_AGENTS_FOLDER)


@agent_router.post("/api/agents")
def make_agent(form: AgentForm):
    agent_form = clean_agent_form(form.name, form.description, form.tools, form.instructions)
    try:
        return save_my_agent(settings.MY_AGENTS_FOLDER, agent_form, find_taken_names(), form.replace)
    except AgentMakerError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    except TakenNameError as problem:
        raise HTTPException(status_code=409, detail=str(problem))


@agent_router.delete("/api/agents/{agent_name}")
def remove_agent(agent_name: str):
    delete_my_agent(settings.MY_AGENTS_FOLDER, agent_name)
    return {"deleted": agent_name}
