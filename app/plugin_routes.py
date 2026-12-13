from fastapi import APIRouter, HTTPException, UploadFile

from app import settings
from app.plugin_library import PluginError, list_plugin_files, list_plugins, read_plugin_file
from app.plugin_upload import install_plugin, read_upload_bytes

plugin_router = APIRouter()


@plugin_router.get("/api/plugins")
def get_plugins():
    return list_plugins(settings.PLUGINS_FOLDER)


@plugin_router.post("/api/plugins")
async def upload_plugin(plugin_file: UploadFile):
    try:
        zip_bytes = await read_upload_bytes(plugin_file)
        plugin_name = install_plugin(zip_bytes, plugin_file.filename or "", settings.PLUGINS_FOLDER)
    except PluginError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
    return {"name": plugin_name}


@plugin_router.get("/api/plugins/{plugin_name}/files")
def get_plugin_files(plugin_name: str):
    try:
        return list_plugin_files(settings.PLUGINS_FOLDER, plugin_name)
    except PluginError as problem:
        raise HTTPException(status_code=404, detail=str(problem))


@plugin_router.get("/api/plugins/{plugin_name}/file")
def get_plugin_file(plugin_name: str, path: str):
    try:
        content = read_plugin_file(settings.PLUGINS_FOLDER, plugin_name, path)
        return {"path": path, "content": content}
    except PluginError as problem:
        raise HTTPException(status_code=400, detail=str(problem))
