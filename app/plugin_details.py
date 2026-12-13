import json
import os

from app.front_matter import split_front_matter
from app.plugin_library import find_plugin_folder, list_plugin_files
from app.plugin_switch import is_turned_on


def read_json_file(file_path):
    try:
        with open(file_path, encoding="utf-8-sig", errors="replace") as json_file:
            content = json.load(json_file)
    except (OSError, json.JSONDecodeError):
        return {}
    return content if isinstance(content, dict) else {}


def read_text_field(details, field_name):
    value = details.get(field_name)
    return value if isinstance(value, str) else ""


def read_keywords(manifest):
    keywords = manifest.get("keywords")
    if not isinstance(keywords, list):
        return []
    return [word for word in keywords if isinstance(word, str)][:12]


def newest_change(plugin_folder, file_paths):
    times = [os.path.getmtime(os.path.join(plugin_folder, path)) for path in file_paths]
    return max(times, default=0)


def read_author(manifest):
    author = manifest.get("author")
    if isinstance(author, dict):
        return read_text_field(author, "name")
    return author if isinstance(author, str) else ""


def describe_markdown(plugin_folder, file_path):
    full_path = os.path.join(plugin_folder, file_path)
    try:
        with open(full_path, encoding="utf-8-sig", errors="replace") as markdown_file:
            front_matter = split_front_matter(markdown_file.read())
    except OSError:
        front_matter = None
    details = front_matter[0] if front_matter else {}
    fallback_name = os.path.splitext(os.path.basename(file_path))[0]
    if fallback_name == "SKILL":
        fallback_name = os.path.basename(os.path.dirname(file_path))
    name = read_text_field(details, "name") or fallback_name
    return {"name": name, "description": read_text_field(details, "description"), "path": file_path}


def pick_files(file_paths, root, folder_name, ends_with):
    start = f"{root}/{folder_name}/" if root else f"{folder_name}/"
    return [path for path in file_paths if path.startswith(start) and path.endswith(ends_with)]


def read_mcp_names(plugin_folder, root):
    mcp_file = read_json_file(os.path.join(plugin_folder, root, ".mcp.json"))
    servers = mcp_file.get("mcpServers", mcp_file)
    return sorted(name for name in servers if isinstance(servers[name], dict))


def describe_part(plugin_folder, file_paths, root):
    manifest = read_json_file(os.path.join(plugin_folder, root, ".claude-plugin", "plugin.json"))
    items = {}
    for section, ends_with in (("skills", "/SKILL.md"), ("commands", ".md"), ("agents", ".md")):
        picked = pick_files(file_paths, root, section, ends_with)
        items[section] = [describe_markdown(plugin_folder, path) for path in picked]
    return {
        "name": read_text_field(manifest, "name") or os.path.basename(root) or "plugin",
        "description": read_text_field(manifest, "description"),
        "version": read_text_field(manifest, "version"),
        "author": read_author(manifest),
        "keywords": read_keywords(manifest),
        **items,
        "mcp": read_mcp_names(plugin_folder, root),
    }


def find_part_roots(file_paths):
    marker = ".claude-plugin/plugin.json"
    roots = [path[: -len(marker)].rstrip("/") for path in file_paths if path.endswith(marker)]
    return sorted(set(roots))


def loose_skills(plugin_folder, file_paths):
    skill_paths = [path for path in file_paths if path.endswith("SKILL.md")]
    return [describe_markdown(plugin_folder, path) for path in skill_paths]


def keep_one_part(file_paths, roots, part):
    if not part or part not in roots:
        return file_paths, roots
    return [path for path in file_paths if path.startswith(f"{part}/")], [part]


def describe_plugin(plugins_folder, plugin_name, part=""):
    plugin_folder = find_plugin_folder(plugins_folder, plugin_name)
    all_paths = list_plugin_files(plugins_folder, plugin_name)
    file_paths, roots = keep_one_part(all_paths, find_part_roots(all_paths), part)
    return {
        "name": plugin_name,
        "part": part if roots == [part] else "",
        "parts": [describe_part(plugin_folder, file_paths, root) for root in roots],
        "looseSkills": [] if roots else loose_skills(plugin_folder, file_paths),
        "files": file_paths,
        "turnedOn": is_turned_on(plugins_folder, plugin_name),
        "changedAt": newest_change(plugin_folder, file_paths),
    }
