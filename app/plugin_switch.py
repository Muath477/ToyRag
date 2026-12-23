import json
import os
import threading

from app.save_json import save_json

SWITCH_FILE_NAME = ".turned-off.json"
switch_lock = threading.Lock()


def switch_file(plugins_folder):
    return os.path.join(plugins_folder, SWITCH_FILE_NAME)


def read_turned_off(plugins_folder):
    try:
        with open(switch_file(plugins_folder), encoding="utf-8") as saved_file:
            names = json.load(saved_file)
    except (OSError, ValueError):
        return []
    return [name for name in names if isinstance(name, str)] if isinstance(names, list) else []


def is_turned_on(plugins_folder, plugin_name):
    return plugin_name not in read_turned_off(plugins_folder)


def turn_plugin(plugins_folder, plugin_name, turn_on):
    with switch_lock:
        names = set(read_turned_off(plugins_folder))
        if turn_on:
            names.discard(plugin_name)
        else:
            names.add(plugin_name)
        save_json(switch_file(plugins_folder), sorted(names))
