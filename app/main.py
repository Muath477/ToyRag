import os
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app import settings
from app.agent_routes import agent_router
from app.auth_routes import auth_router
from app.chat_list_routes import chat_list_router
from app.connect_routes import connect_router
from app.engine_routes import engine_router
from app.knowledge_routes import knowledge_router
from app.fresh_files import ask_browser_to_recheck
from app.index_worker import keep_indexing
from app.login_gate import check_login
from app.mcp_page import mcp_page_router
from app.mcp_routes import mcp_router
from app.memory_routes import memory_router
from app.origin_check import check_same_origin
from app.owner_gate import check_owner
from app.page_routes import page_router
from app.plugin_routes import plugin_router
from app.react_pages import react_router
from app.running_routes import running_router
from app.settings_routes import settings_router
from app.whatsapp_loop import keep_checking
from app.voice_routes import voice_router
from app.whatsapp_mcp import whatsapp_mcp_router
from app.whatsapp_routes import whatsapp_router
from app.whatsapp_send_routes import whatsapp_send_router
from app.work_file_routes import work_file_router
from app.workflow_routes import workflow_router


@asynccontextmanager
async def run_background_work(app):
    checking = asyncio.create_task(keep_checking())
    indexing = asyncio.create_task(keep_indexing())
    yield
    checking.cancel()
    indexing.cancel()


app = FastAPI(title="Toyrag", lifespan=run_background_work)
app.middleware("http")(check_owner)
app.middleware("http")(check_login)
app.middleware("http")(check_same_origin)
app.middleware("http")(ask_browser_to_recheck)
app.include_router(auth_router)
app.include_router(mcp_router)
app.include_router(mcp_page_router)
app.include_router(connect_router)
app.include_router(memory_router)
app.include_router(agent_router)
app.include_router(workflow_router)
app.include_router(work_file_router)
app.include_router(running_router)
app.include_router(page_router)
app.include_router(chat_list_router)
app.include_router(plugin_router)
app.include_router(settings_router)
app.include_router(engine_router)
app.include_router(knowledge_router)
app.include_router(voice_router)
app.include_router(whatsapp_router)
app.include_router(whatsapp_send_router)
app.include_router(whatsapp_mcp_router)
app.mount("/static", StaticFiles(directory=settings.WEB_FOLDER), name="static")
react_assets = os.path.join(settings.FRONTEND_FOLDER, "assets")
app.mount("/app/assets", StaticFiles(directory=react_assets, check_dir=False), name="react_assets")
app.include_router(react_router)
