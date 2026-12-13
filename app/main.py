from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app import settings
from app.agent_routes import agent_router
from app.mcp_routes import mcp_router
from app.origin_check import check_same_origin
from app.page_routes import page_router
from app.plugin_routes import plugin_router
from app.settings_routes import settings_router
from app.workflow_routes import workflow_router

app = FastAPI(title="Toyrag")
app.middleware("http")(check_same_origin)
app.include_router(mcp_router)
app.include_router(agent_router)
app.include_router(workflow_router)
app.include_router(page_router)
app.include_router(plugin_router)
app.include_router(settings_router)
app.mount("/static", StaticFiles(directory=settings.WEB_FOLDER), name="static")
