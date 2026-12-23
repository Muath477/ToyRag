import os
import re
import threading

import yaml

from app.agent_library import MY_CATEGORY, read_agent_file
from app.save_json import save_text
from app.taken_name import TakenNameError

TOOL_KINDS = ("none", "files", "shell", "web", "any")
NAME_PATTERN = r"[a-z0-9][a-z0-9-]{1,39}"
INSTRUCTIONS_LIMIT = 4000
agents_lock = threading.Lock()


class AgentMakerError(Exception):
    pass


def check_agent_form(form, taken_names):
    if not re.fullmatch(NAME_PATTERN, form["name"]):
        raise AgentMakerError("اكتب الاسم بحروف إنجليزية صغيرة وأرقام و - من 2 إلى 40 حرف، مثل trip-planner.")
    if form["name"] in taken_names:
        raise AgentMakerError("فيه وكيل جاهز بهذا الاسم. اختر اسم ثاني.")
    if not form["description"] or not form["instructions"]:
        raise AgentMakerError("اكتب وش يسوي الوكيل، واكتب تعليماته.")
    if len(form["instructions"]) > INSTRUCTIONS_LIMIT:
        raise AgentMakerError(f"التعليمات طويلة. الحد {INSTRUCTIONS_LIMIT} حرف.")
    check_tool_kinds(form["tools"])


def check_tool_kinds(tools):
    if not tools or any(tool not in TOOL_KINDS for tool in tools):
        raise AgentMakerError("اختر أدوات الوكيل من القائمة.")
    if len(tools) > 1 and ("none" in tools or "any" in tools):
        raise AgentMakerError("«بدون أدوات» و«أي أداة» ما تنجمع مع أدوات ثانية.")


def write_agent_text(form):
    details = {"name": form["name"], "description": form["description"]}
    if form["tools"] != ["any"]:
        details["tools"] = ", ".join(form["tools"])
    header = yaml.safe_dump(details, allow_unicode=True, sort_keys=False)
    return f"---\n{header}---\n{form['instructions']}\n"


def clean_tool_names(tools):
    tool_names = []
    for tool in tools:
        tool_name = tool.strip()
        if tool_name and tool_name not in tool_names:
            tool_names.append(tool_name)
    return tool_names


def clean_agent_form(name, description, tools, instructions):
    return {
        "name": name.strip(),
        "description": " ".join(description.split()),
        "tools": clean_tool_names(tools),
        "instructions": instructions.strip(),
    }


def is_saved_agent(agent_path):
    return os.path.isfile(agent_path) and read_agent_file(agent_path, MY_CATEGORY) is not None


def save_my_agent(my_agents_folder, form, taken_names, replace):
    check_agent_form(form, taken_names)
    agent_path = os.path.join(my_agents_folder, f"{form['name']}.md")
    with agents_lock:
        if not replace and is_saved_agent(agent_path):
            raise TakenNameError()
        save_text(agent_path, write_agent_text(form))
    return {"name": form["name"]}


def delete_my_agent(my_agents_folder, name):
    if not re.fullmatch(NAME_PATTERN, name):
        return
    agent_path = os.path.join(my_agents_folder, f"{name}.md")
    if os.path.isfile(agent_path):
        os.remove(agent_path)
