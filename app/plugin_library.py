import os
import re
import shutil
import unicodedata

from app.plugin_manifest import read_json_file, read_text_field
from app.plugin_switch import read_turned_off, turn_plugin

MAX_SHOWN_FILE_SIZE = 1024 * 1024
MAX_PLUGIN_NAME_LENGTH = 64


class PluginError(Exception):
    pass


def make_plugin_name(file_name):
    base_name = os.path.splitext(os.path.basename(file_name))[0]
    letters = unicodedata.normalize("NFKC", base_name).lower()
    bare_letters = "".join(letter for letter in letters if not unicodedata.combining(letter))
    plugin_name = re.sub(r"[^\w-]+", "-", bare_letters).strip("-")
    plugin_name = plugin_name[:MAX_PLUGIN_NAME_LENGTH].strip("-")
    if not plugin_name:
        raise PluginError("سمّ الملف بحروف واضحة، مثل my-plugin.zip، وارفعه مرة ثانية.")
    return plugin_name


def read_plugin_description(plugin_folder):
    for current_folder, _, file_names in os.walk(plugin_folder):
        if "plugin.json" in file_names and current_folder.endswith(".claude-plugin"):
            return read_text_field(read_json_file(os.path.join(current_folder, "plugin.json")), "description")
    return ""


def list_plugins(plugins_folder):
    plugins = []
    if not os.path.isdir(plugins_folder):
        return plugins
    turned_off = read_turned_off(plugins_folder)
    for plugin_name in sorted(os.listdir(plugins_folder)):
        plugin_folder = os.path.join(plugins_folder, plugin_name)
        if os.path.isdir(plugin_folder) and not plugin_name.startswith("."):
            description = read_plugin_description(plugin_folder)
            turned_on = plugin_name not in turned_off
            plugins.append({"name": plugin_name, "description": description, "turnedOn": turned_on})
    return plugins


def find_plugin_folder(plugins_folder, plugin_name):
    for plugin in list_plugins(plugins_folder):
        if plugin["name"] == plugin_name:
            return os.path.join(plugins_folder, plugin_name)
    raise PluginError("البلوقن مو موجود")


def list_plugin_files(plugins_folder, plugin_name):
    plugin_folder = find_plugin_folder(plugins_folder, plugin_name)
    file_paths = []
    for current_folder, _, file_names in os.walk(plugin_folder):
        for file_name in file_names:
            full_path = os.path.join(current_folder, file_name)
            if not os.path.islink(full_path):
                file_paths.append(os.path.relpath(full_path, plugin_folder).replace("\\", "/"))
    return sorted(file_paths)


def read_plugin_file(plugins_folder, plugin_name, file_path):
    if file_path not in list_plugin_files(plugins_folder, plugin_name):
        raise PluginError("الملف مو موجود")
    full_path = os.path.join(plugins_folder, plugin_name, file_path)
    if os.path.getsize(full_path) > MAX_SHOWN_FILE_SIZE:
        raise PluginError("الملف أكبر من 1 ميقا، فما ينعرض هنا.")
    with open(full_path, "rb") as plugin_file:
        content = plugin_file.read()
    if b"\x00" in content:
        raise PluginError("هذا الملف مو نص، فما ينعرض هنا.")
    try:
        return content.decode("utf-8")
    except UnicodeDecodeError:
        raise PluginError("هذا الملف مو نص، فما ينعرض هنا.")


def remove_plugin(plugins_folder, plugin_name):
    shutil.rmtree(find_plugin_folder(plugins_folder, plugin_name))
    turn_plugin(plugins_folder, plugin_name, True)
