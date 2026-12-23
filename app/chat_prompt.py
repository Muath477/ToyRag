from app import settings
from app.agent_library import add_agent_to_prompt, load_agent
from app.skill_library import add_skill_to_prompt, load_skill_instructions
from app.voice_rules import add_voice_to_prompt

HISTORY_CHARACTER_LIMIT = 8000
ROLE_NAMES = {"user": "User", "assistant": "Assistant"}


def add_skill(user_text, skill_name):
    if not skill_name:
        return user_text
    skills_folder = settings.SKILLS_FOLDER
    instructions = load_skill_instructions(skills_folder, settings.PLUGINS_FOLDER, skill_name)
    if instructions is None:
        return user_text
    return add_skill_to_prompt(skill_name, instructions, user_text)


def add_agent(prompt_text, agent_name, mcp_servers):
    if not agent_name:
        return prompt_text
    folders = [settings.AGENTS_FOLDER, settings.PLUGINS_FOLDER]
    agent = load_agent(*folders, agent_name, settings.MY_AGENTS_FOLDER)
    if agent is None:
        return prompt_text
    return add_agent_to_prompt(agent, prompt_text, mcp_servers)


def write_message_line(message, text):
    role_name = ROLE_NAMES.get(message["role"], message["role"])
    return f"{role_name}: {text}"


def write_earlier_messages(earlier_messages, character_limit=HISTORY_CHARACTER_LIMIT):
    kept_lines = []
    room_left = character_limit
    for message in reversed(earlier_messages):
        line = write_message_line(message, message["text"])
        if len(line) > room_left:
            break
        kept_lines.insert(0, line)
        room_left -= len(line) + 2
    if not kept_lines:
        newest_message = earlier_messages[-1]
        text_end = newest_message["text"][-character_limit:]
        kept_lines.append(write_message_line(newest_message, text_end))
    return "\n\n".join(kept_lines)


def build_prompt(user_text, skill_name, agent_name, earlier_messages, mcp_servers=(), first_message=True):
    prompt_text = add_agent(add_skill(user_text, skill_name), agent_name, mcp_servers)
    if earlier_messages:
        transcript = write_earlier_messages(earlier_messages)
        prompt_text = (
            "This chat already has earlier messages. Continue from them.\n\n"
            f"<earlier_messages>\n{transcript}\n</earlier_messages>\n\n{prompt_text}"
        )
    return add_voice_to_prompt(prompt_text, first_message)
