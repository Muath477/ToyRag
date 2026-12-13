import io
import lzma
import os
import shutil
import zipfile
import zlib

from app.plugin_library import PluginError, make_plugin_name

MAX_PLUGIN_SIZE = 200 * 1024 * 1024
MAX_PLUGIN_FILES = 5000
UPLOAD_CHUNK_SIZE = 1024 * 1024
ZIP_READ_ERRORS = (
    zipfile.BadZipFile,
    EOFError,
    OSError,
    RuntimeError,
    ValueError,
    lzma.LZMAError,
    zlib.error,
)


async def read_upload_bytes(upload_file):
    chunks = []
    total_size = 0
    while True:
        chunk = await upload_file.read(UPLOAD_CHUNK_SIZE)
        if not chunk:
            return b"".join(chunks)
        total_size += len(chunk)
        if total_size > MAX_PLUGIN_SIZE:
            raise PluginError("plugin is too big")
        chunks.append(chunk)


def check_zip_is_safe(plugin_zip):
    members = plugin_zip.infolist()
    if len(members) > MAX_PLUGIN_FILES:
        raise PluginError("too many files in the plugin")
    total_size = 0
    for member in members:
        total_size += member.file_size
        parts = member.filename.replace("\\", "/").split("/")
        if member.filename.startswith(("/", "\\")) or ".." in parts or ":" in member.filename:
            raise PluginError("unsafe file path in the plugin")
    if total_size > MAX_PLUGIN_SIZE:
        raise PluginError("plugin is too big")


def open_plugin_zip(zip_bytes):
    try:
        plugin_zip = zipfile.ZipFile(io.BytesIO(zip_bytes))
    except ZIP_READ_ERRORS:
        raise PluginError("file is not a zip")
    check_zip_is_safe(plugin_zip)
    return plugin_zip


def extract_plugin_zip(plugin_zip, upload_folder):
    if os.path.isdir(upload_folder):
        shutil.rmtree(upload_folder)
    try:
        plugin_zip.extractall(upload_folder)
    except ZIP_READ_ERRORS:
        shutil.rmtree(upload_folder, ignore_errors=True)
        raise PluginError("could not open the files inside the zip")


def install_plugin(zip_bytes, file_name, plugins_folder):
    plugin_name = make_plugin_name(file_name)
    plugin_zip = open_plugin_zip(zip_bytes)
    plugin_folder = os.path.join(plugins_folder, plugin_name)
    upload_folder = os.path.join(plugins_folder, f".uploading-{plugin_name}")
    extract_plugin_zip(plugin_zip, upload_folder)
    if os.path.isdir(plugin_folder):
        shutil.rmtree(plugin_folder)
    os.rename(upload_folder, plugin_folder)
    return plugin_name
