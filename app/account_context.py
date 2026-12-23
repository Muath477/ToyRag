from app import settings
from app.account_memory import list_memories
from app.agent_library import list_agents
from app.chat_prompt import build_prompt
from app.flash_memory import says_nothing
from app.mentioned_chats import write_mentioned_chats
from app.mcp_servers import read_mcp_servers
from app.plugin_library import list_plugins
from app.skill_library import list_skills
from app.source_prompt import write_sources_block
from app.whatsapp_link import read_login_state
from app.whatsapp_store import load_whatsapp_settings
from app.workflow_library import list_workflows

NAME_LIMIT = 25
PROMPT_MEMORY_LIMIT = 5
LOCAL_ASKS = (
    '"اربط الواتساب" (واتس = واتساب)', '"اربط <اسم موقع>"', '"تعلّم أسلوبي من الواتساب"',
    '"شغّل الرد الآلي من 22 إلى 7"', '"وقّف الرد الآلي"', '"ارسل لـ <اسم>: <رسالة>"',
    '"وش آخر رسائل <اسم>"', '"تذكّر <شي>"', '"وش تتذكر عني"',
)


def join_names(names):
    shown = ", ".join(names[:NAME_LIMIT])
    return shown + (f" (+{len(names) - NAME_LIMIT})" if len(names) > NAME_LIMIT else "") or "none"


def describe_whatsapp():
    whatsapp_settings = load_whatsapp_settings()
    linked = "linked" if read_login_state()["connected"] else "not linked yet"
    learned = "learned his writing style" if whatsapp_settings["style_notes"] else "style not learned yet"
    auto_reply = "on" if whatsapp_settings["enabled"] else "off"
    return f"- WhatsApp ('واتس' means WhatsApp): {linked}, {learned}, auto reply {auto_reply}."


def describe_library():
    servers = [server["name"] for server in read_mcp_servers(settings.MCP_SERVERS_FILE)]
    plugins = [plugin["name"] for plugin in list_plugins(settings.PLUGINS_FOLDER) if plugin["turnedOn"]]
    skills = [skill["name"] for skill in list_skills(settings.SKILLS_FOLDER, settings.PLUGINS_FOLDER)]
    agents = list_agents(settings.AGENTS_FOLDER, settings.PLUGINS_FOLDER, settings.MY_AGENTS_FOLDER)
    workflows = list_workflows(settings.WORKFLOWS_FOLDER, settings.MY_WORKFLOWS_FOLDER)
    return [
        f"- MCP servers (their tools are yours): {join_names(servers)}.",
        f"- Plugins on: {join_names(plugins)}.",
        f"- Skills (user types /name): {join_names(skills)}.",
        f"- {len(agents)} agents (user types @name) and {len(workflows)} workflows.",
    ]


def pick_memories(account):
    saved = list_memories(settings.MEMORY_FILE, account)
    said = [memory["text"] for memory in saved if memory["source"] == "said"]
    learned = [memory["text"] for memory in saved if memory["source"] != "said" and not says_nothing(memory["text"])]
    return (said + learned)[:PROMPT_MEMORY_LIMIT]


def describe_account(account):
    lines = ["You run inside Toyrag, the user's own platform. What his account has now:"]
    lines += [describe_whatsapp()] + describe_library()
    lines.append("- Commands that work even without tools: " + ", ".join(LOCAL_ASKS) + ".")
    memories = pick_memories(account)
    if memories:
        lines.append("What you know about him already:\n" + "\n".join(f"- {text}" for text in memories))
    lines.append("Never say you know nothing about these. If a tool is missing, tell him the command to type.")
    return "\n".join(lines)


def build_chat_prompt(request, earlier_messages, fresh):
    agent_name = request["agents"][0] if request["agents"] else ""
    servers = read_mcp_servers(settings.MCP_SERVERS_FILE)
    prompt_text = build_prompt(request["text"], request["skill"], agent_name, earlier_messages, servers, fresh)
    parts = []
    account = request.get("account", "")
    if fresh:
        parts.append(f"<account>\n{describe_account(account)}\n</account>")
    chats_block = write_mentioned_chats(settings.HISTORY_FILE, account, request.get("chats", []))
    if chats_block:
        parts.append(chats_block)
    sources_block = write_sources_block(request.get("sources", []))
    if sources_block:
        parts.append(sources_block)
    return "\n\n".join(parts + [prompt_text])
