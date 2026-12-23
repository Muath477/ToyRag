import os

from app.plugin_details import find_part_roots
from app.plugin_library import PluginError, find_plugin_folder, list_plugin_files, list_plugins
from app.plugin_manifest import read_json_file, read_text_field


def make_part_card(plugin, plugin_folder, root):
    manifest = read_json_file(os.path.join(plugin_folder, root, ".claude-plugin", "plugin.json"))
    title = read_text_field(manifest, "name") or os.path.basename(root)
    description = read_text_field(manifest, "description")
    return {**plugin, "part": root, "title": title, "description": description}


def expand_plugin(plugins_folder, plugin):
    roots = find_part_roots(list_plugin_files(plugins_folder, plugin["name"]))
    if len(roots) < 2:
        return [{**plugin, "part": "", "title": plugin["name"]}]
    plugin_folder = find_plugin_folder(plugins_folder, plugin["name"])
    return [make_part_card(plugin, plugin_folder, root) for root in roots]


def list_plugin_cards(plugins_folder):
    cards = []
    for plugin in list_plugins(plugins_folder):
        try:
            cards.extend(expand_plugin(plugins_folder, plugin))
        except PluginError:
            continue
    return cards
