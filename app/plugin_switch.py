import json
import os

SWITCH_FILE_NAME = ".turned-off.json"


def switch_file(plugins_folder):
    return os.path.join(plugins_folder, SWITCH_FILE_NAME)


def read_turned_off(plugins_folder):
    try:
        with open(switch_file(plugins_folder), encoding="utf-8") as saved_file:
            names = json.load(saved_file)
    except (OSError, json.JSONDecodeError):
        return []
    return [name for name in names if isinstance(name, str)] if isinstance(names, list) else []


def is_turned_on(plugins_folder, plugin_name):
    return plugin_name not in read_turned_off(plugins_folder)


def turn_plugin(plugins_folder, plugin_name, turn_on):
    names = set(read_turned_off(plugins_folder))
    if turn_on:
        names.discard(plugin_name)
    else:
        names.add(plugin_name)
    os.makedirs(plugins_folder, exist_ok=True)
    with open(switch_file(plugins_folder), "w", encoding="utf-8") as saved_file:
        json.dump(sorted(names), saved_file)
