import os
import re

import yaml

TOOL_KINDS = ("none", "files", "shell", "web", "any")
NAME_PATTERN = r"[a-z0-9][a-z0-9-]{1,39}"
INSTRUCTIONS_LIMIT = 4000


class AgentMakerError(Exception):
    pass


def check_agent_form(form, taken_names):
    if not re.fullmatch(NAME_PATTERN, form["name"]):
        raise AgentMakerError("name must be 2 to 40 small English letters, numbers or -")
    if form["name"] in taken_names:
        raise AgentMakerError("a built-in or plugin agent already has this name")
    if not form["description"] or not form["instructions"]:
        raise AgentMakerError("description and instructions are needed")
    if len(form["instructions"]) > INSTRUCTIONS_LIMIT:
        raise AgentMakerError(f"instructions must be under {INSTRUCTIONS_LIMIT} characters")
    if not form["tools"] or any(tool not in TOOL_KINDS for tool in form["tools"]):
        raise AgentMakerError("tools must be none, files, shell, web or any")


def write_agent_text(form):
    details = {"name": form["name"], "description": form["description"]}
    if form["tools"] != ["any"]:
        details["tools"] = ", ".join(form["tools"])
    header = yaml.safe_dump(details, allow_unicode=True, sort_keys=False)
    return f"---\n{header}---\n{form['instructions']}\n"


def clean_agent_form(name, description, tools, instructions):
    return {
        "name": name.strip(),
        "description": " ".join(description.split()),
        "tools": [tool.strip() for tool in tools if tool.strip()],
        "instructions": instructions.strip(),
    }


def save_my_agent(my_agents_folder, form, taken_names):
    check_agent_form(form, taken_names)
    os.makedirs(my_agents_folder, exist_ok=True)
    agent_path = os.path.join(my_agents_folder, f"{form['name']}.md")
    with open(agent_path, "w", encoding="utf-8") as agent_file:
        agent_file.write(write_agent_text(form))
    return {"name": form["name"]}


def delete_my_agent(my_agents_folder, name):
    if not re.fullmatch(NAME_PATTERN, name):
        return
    agent_path = os.path.join(my_agents_folder, f"{name}.md")
    if os.path.isfile(agent_path):
        os.remove(agent_path)
