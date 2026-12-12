from app import settings
from app.skill_library import add_skill_to_prompt, load_skill_instructions

HISTORY_CHARACTER_LIMIT = 12000
ROLE_NAMES = {"user": "User", "assistant": "Assistant"}


def add_skill(user_text, skill_name):
    if not skill_name:
        return user_text
    skills_folder = settings.SKILLS_FOLDER
    instructions = load_skill_instructions(skills_folder, settings.PLUGINS_FOLDER, skill_name)
    if instructions is None:
        return user_text
    return add_skill_to_prompt(skill_name, instructions, user_text)


def write_earlier_messages(earlier_messages):
    lines = []
    for message in earlier_messages:
        role_name = ROLE_NAMES.get(message["role"], message["role"])
        lines.append(f"{role_name}: {message['text']}")
    transcript = "\n\n".join(lines)
    return transcript[-HISTORY_CHARACTER_LIMIT:]


def build_prompt(user_text, skill_name, earlier_messages):
    prompt_text = add_skill(user_text, skill_name)
    if not earlier_messages:
        return prompt_text
    transcript = write_earlier_messages(earlier_messages)
    return (
        "This chat already has earlier messages. Continue from them.\n\n"
        f"<earlier_messages>\n{transcript}\n</earlier_messages>\n\n{prompt_text}"
    )
