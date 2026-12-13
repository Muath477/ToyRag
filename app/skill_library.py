import os

from app.front_matter import split_front_matter
from app.plugin_switch import read_turned_off


def read_skill_field(details, field_name):
    value = details.get(field_name)
    if value is None or isinstance(value, (dict, list)):
        return ""
    return str(value)


def read_skill_file(skill_file_path):
    try:
        with open(skill_file_path, encoding="utf-8-sig", errors="replace") as skill_file:
            front_matter = split_front_matter(skill_file.read())
    except OSError:
        return None
    if front_matter is None:
        return None
    details, instructions = front_matter
    return {
        "name": read_skill_field(details, "name"),
        "description": read_skill_field(details, "description"),
        "instructions": instructions,
    }


def find_skills_in_folder(folder, name_prefix=""):
    skills = []
    for current_folder, _, file_names in sorted(os.walk(folder)):
        if "SKILL.md" not in file_names:
            continue
        skill = read_skill_file(os.path.join(current_folder, "SKILL.md"))
        if skill and skill["name"]:
            skill["name"] = name_prefix + skill["name"]
            skills.append(skill)
    return skills


def find_all_skills(skills_folder, plugins_folder):
    skills = find_skills_in_folder(skills_folder)
    if os.path.isdir(plugins_folder):
        turned_off = read_turned_off(plugins_folder)
        for plugin_name in sorted(os.listdir(plugins_folder)):
            if plugin_name.startswith(".") or plugin_name in turned_off:
                continue
            plugin_folder = os.path.join(plugins_folder, plugin_name)
            skills += find_skills_in_folder(plugin_folder, f"{plugin_name}:")
    return skills


def list_skills(skills_folder, plugins_folder):
    skill_cards = []
    for skill in find_all_skills(skills_folder, plugins_folder):
        skill_cards.append({"name": skill["name"], "description": skill["description"]})
    return skill_cards


def load_skill_instructions(skills_folder, plugins_folder, skill_name):
    for skill in find_all_skills(skills_folder, plugins_folder):
        if skill["name"] == skill_name:
            return skill["instructions"]
    return None


def add_skill_to_prompt(skill_name, instructions, user_text):
    return (
        f"Follow the skill '{skill_name}' for this message.\n\n"
        f"<skill>\n{instructions}\n</skill>\n\n"
        f"{user_text}"
    )
