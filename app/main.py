import os

from fastapi import FastAPI, HTTPException, UploadFile, WebSocket
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app import settings
from app.agent_library import list_agents
from app.chat_history import delete_chat, list_chats, load_messages
from app.chat_socket import run_chat_socket
from app.agent_routes import agent_router
from app.mcp_routes import mcp_router
from app.model_choices import list_all_models
from app.plugin_library import PluginError, list_plugin_files, list_plugins, read_plugin_file
from app.plugin_upload import install_plugin, read_upload_bytes
from app.skill_library import list_skills
from app.workflow_routes import workflow_router

app = FastAPI(title="Toyrag")
app.include_router(mcp_router)
app.include_router(agent_router)
app.include_router(workflow_router)


@app.get("/")
def chat_page():
    return FileResponse(os.path.join(settings.WEB_FOLDER, "chat.html"))


@app.get("/plugins")
def plugins_page():
    return FileResponse(os.path.join(settings.WEB_FOLDER, "plugins.html"))


@app.get("/mcp")
def mcp_page():
    return FileResponse(os.path.join(settings.WEB_FOLDER, "mcp.html"))


@app.get("/api/chats")
def get_chats():
    return list_chats(settings.HISTORY_FILE)


@app.get("/api/chats/{chat_id}/messages")
def get_chat_messages(chat_id: int):
    return load_messages(settings.HISTORY_FILE, chat_id)


@app.delete("/api/chats/{chat_id}")
def remove_chat(chat_id: int):
    delete_chat(settings.HISTORY_FILE, chat_id)
    return {"deleted": chat_id}


@app.get("/api/models")
async def get_models():
    return await list_all_models(settings.OLLAMA_URL, settings.API_MODELS)


@app.get("/api/skills")
def get_skills():
    return list_skills(settings.SKILLS_FOLDER, settings.PLUGINS_FOLDER)


@app.get("/api/agents")
def get_agents():
    return list_agents(settings.AGENTS_FOLDER, settings.PLUGINS_FOLDER, settings.MY_AGENTS_FOLDER)


@app.get("/api/plugins")
def get_plugins():
    return list_plugins(settings.PLUGINS_FOLDER)


@app.post("/api/plugins")
async def upload_plugin(plugin_file: UploadFile):
    try:
        zip_bytes = await read_upload_bytes(plugin_file)
        plugin_name = install_plugin(zip_bytes, plugin_file.filename or "", settings.PLUGINS_FOLDER)
    except PluginError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"name": plugin_name}


@app.get("/api/plugins/{plugin_name}/files")
def get_plugin_files(plugin_name: str):
    try:
        return list_plugin_files(settings.PLUGINS_FOLDER, plugin_name)
    except PluginError as problem:
        raise HTTPException(status_code=404, detail=str(problem))


@app.get("/api/plugins/{plugin_name}/file")
def get_plugin_file(plugin_name: str, path: str):
    try:
        content = read_plugin_file(settings.PLUGINS_FOLDER, plugin_name, path)
        return {"path": path, "content": content}
    except PluginError as problem:
        raise HTTPException(status_code=400, detail=str(problem))


@app.websocket("/ws/chat")
async def chat_socket(websocket: WebSocket):
    await run_chat_socket(websocket)


app.mount("/static", StaticFiles(directory=settings.WEB_FOLDER), name="static")
