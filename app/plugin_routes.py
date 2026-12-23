from fastapi import APIRouter, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel

from app import settings
from app.plugin_cards import list_plugin_cards
from app.plugin_details import describe_plugin
from app.plugin_library import PluginError, find_plugin_folder, read_plugin_file, remove_plugin
from app.plugin_switch import turn_plugin
from app.plugin_upload import install_plugin, read_upload_bytes

plugin_router = APIRouter()


class PluginSwitch(BaseModel):
    turnedOn: bool


@plugin_router.get("/api/plugins")
def get_plugins():
    return list_plugin_cards(settings.PLUGINS_FOLDER)


@plugin_router.post("/api/plugins")
async def upload_plugin(plugin_file: UploadFile):
    try:
        zip_bytes = await read_upload_bytes(plugin_file)
        file_name = plugin_file.filename or ""
        plugin_name = await run_in_threadpool(install_plugin, zip_bytes, file_name, settings.PLUGINS_FOLDER)
    except PluginError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"name": plugin_name}


@plugin_router.get("/api/plugins/{plugin_name}")
def get_plugin(plugin_name: str, part: str = ""):
    try:
        return describe_plugin(settings.PLUGINS_FOLDER, plugin_name, part)
    except PluginError as problem:
        raise HTTPException(status_code=404, detail=str(problem))


@plugin_router.delete("/api/plugins/{plugin_name}")
def delete_plugin(plugin_name: str):
    try:
        remove_plugin(settings.PLUGINS_FOLDER, plugin_name)
    except PluginError as problem:
        raise HTTPException(status_code=404, detail=str(problem))
    return {"deleted": plugin_name}


@plugin_router.get("/api/plugins/{plugin_name}/file")
def get_plugin_file(plugin_name: str, path: str):
    try:
        content = read_plugin_file(settings.PLUGINS_FOLDER, plugin_name, path)
        return {"path": path, "content": content}
    except PluginError as problem:
        raise HTTPException(status_code=400, detail=str(problem))


@plugin_router.put("/api/plugins/{plugin_name}/switch")
def switch_plugin(plugin_name: str, choice: PluginSwitch):
    try:
        find_plugin_folder(settings.PLUGINS_FOLDER, plugin_name)
    except PluginError as problem:
        raise HTTPException(status_code=404, detail=str(problem))
    turn_plugin(settings.PLUGINS_FOLDER, plugin_name, choice.turnedOn)
    return {"name": plugin_name, "turnedOn": choice.turnedOn}
