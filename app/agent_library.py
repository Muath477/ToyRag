import os

from app.front_matter import split_front_matter
from app.plugin_switch import read_turned_off

MY_CATEGORY = "mine"


def read_tool_names(tools_value):
    if tools_value is None:
        return ["any"]
    if isinstance(tools_value, list):
        names = [str(name) for name in tools_value]
    else:
        names = str(tools_value).split(",")
    tool_names = [name.strip() for name in names if name.strip()]
    return tool_names or ["none"]


def read_agent_file(agent_file_path, category):
    with open(agent_file_path, encoding="utf-8-sig", errors="replace") as agent_file:
        front_matter = split_front_matter(agent_file.read())
    if front_matter is None:
        return None
    details, instructions = front_matter
    name = str(details.get("name", "")).strip()
    if not name or not instructions:
        return None
    return {
        "name": name,
        "description": str(details.get("description", "")).strip(),
        "category": category,
        "tools": read_tool_names(details.get("tools")),
        "instructions": instructions,
    }


def read_folder_agents(folder, name_prefix, category):
    agents = []
    for file_name in sorted(os.listdir(folder)):
        file_path = os.path.join(folder, file_name)
        if not file_name.endswith(".md") or not os.path.isfile(file_path):
            continue
        agent = read_agent_file(file_path, category)
        if agent:
            agent["name"] = name_prefix + agent["name"]
            agents.append(agent)
    return agents


def find_built_in_agents(agents_folder):
    agents = []
    for current_folder, _, _ in sorted(os.walk(agents_folder)):
        category = os.path.basename(current_folder)
        agents += read_folder_agents(current_folder, "", category)
    return agents


def find_plugin_agents(plugins_folder):
    agents = []
    if not os.path.isdir(plugins_folder):
        return agents
    turned_off = read_turned_off(plugins_folder)
    for plugin_name in sorted(os.listdir(plugins_folder)):
        if plugin_name in turned_off:
            continue
        plugin_folder = os.path.join(plugins_folder, plugin_name)
        for current_folder, _, _ in sorted(os.walk(plugin_folder)):
            if os.path.basename(current_folder) == "agents":
                agents += read_folder_agents(current_folder, f"{plugin_name}:", plugin_name)
    return agents


def find_my_agents(my_agents_folder):
    if not my_agents_folder or not os.path.isdir(my_agents_folder):
        return []
    return read_folder_agents(my_agents_folder, "", MY_CATEGORY)


def find_all_agents(agents_folder, plugins_folder, my_agents_folder=""):
    built_in_agents = find_built_in_agents(agents_folder)
    return built_in_agents + find_my_agents(my_agents_folder) + find_plugin_agents(plugins_folder)


def list_agents(agents_folder, plugins_folder, my_agents_folder=""):
    agent_cards = []
    for agent in find_all_agents(agents_folder, plugins_folder, my_agents_folder):
        card = {key: agent[key] for key in ("name", "description", "category", "tools")}
        agent_cards.append(card)
    return agent_cards


def load_agent(agents_folder, plugins_folder, agent_name, my_agents_folder=""):
    for agent in find_all_agents(agents_folder, plugins_folder, my_agents_folder):
        if agent["name"] == agent_name:
            return agent
    return None


def write_tool_rule(tool_names):
    if tool_names == ["any"]:
        return "You may use the tools you have, only when the task needs them."
    if tool_names == ["none"]:
        return "Do not call any tool. Answer from the conversation only."
    names_text = ", ".join(tool_names)
    return (
        f"Use only these tools, and only when the task needs them: {names_text}. "
        "If one of them is not available, say so and answer without it."
    )


def add_agent_to_prompt(agent, prompt_text):
    return (
        f"Act as the agent '{agent['name']}' for this message.\n\n"
        f"<agent>\n{agent['instructions']}\n\n{write_tool_rule(agent['tools'])}\n</agent>\n\n"
        f"{prompt_text}"
    )
