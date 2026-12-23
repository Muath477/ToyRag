import re

ANY_TOOL_RULE = "You may use the tools you have, only when the task needs them."
NO_TOOL_RULE = "Do not call any tool. Answer from the conversation only."
NO_WEB_RULE = (
    "You cannot search or open web pages here. Say so in one line, then answer from what you know, "
    "mark it as not checked, and write no links."
)
FILE_TOOLS = ["shell", "tree", "read_image", "write", "edit"]
ENGINE_TOOLS = {
    "files": FILE_TOOLS, "shell": ["shell"], "bash": ["shell"], "read": ["shell", "read_image"],
    "grep": ["shell"], "glob": ["tree"], "ls": ["tree"], "tree": ["tree"], "write": ["write"],
    "edit": ["edit"], "multiedit": ["edit"], "read_image": ["read_image"],
}
WEB_NAMES = {"web", "websearch", "webfetch"}
SEARCH_WORDS = {
    "search", "websearch", "tavily", "exa", "brave", "serper", "serpapi", "duckduckgo",
    "perplexity", "firecrawl", "fetch", "browser", "playwright",
}


def is_search_server(server):
    server_parts = [server["name"], server.get("url", ""), server.get("command", "")]
    server_parts += [str(arg) for arg in server.get("args", [])]
    words = re.findall(r"[a-z0-9]+", " ".join(server_parts).lower())
    return not SEARCH_WORDS.isdisjoint(words)


def pick_engine_tools(tool_names):
    engine_tools = []
    for tool_name in tool_names:
        for engine_tool in ENGINE_TOOLS.get(tool_name.split("(")[0].strip().lower(), []):
            if engine_tool not in engine_tools:
                engine_tools.append(engine_tool)
    return engine_tools


def write_use_rule(usable_tools):
    rule = f"Use only these tools, and only when the task needs them: {', '.join(usable_tools)}."
    return rule + (" Read text files with shell." if "shell" in usable_tools else "")


def write_tool_rule(tool_names, mcp_servers=()):
    if tool_names == ["none"]:
        return NO_TOOL_RULE
    usable_tools = pick_engine_tools(tool_names)
    wants_web = any(tool_name.lower() in WEB_NAMES for tool_name in tool_names)
    search_servers = [server["name"] for server in mcp_servers if is_search_server(server)]
    if wants_web:
        usable_tools += [f"the tools of the MCP server {name}" for name in search_servers]
    rules = [write_use_rule(usable_tools)] if usable_tools else []
    if wants_web and not search_servers:
        rules.append(NO_WEB_RULE)
    return " ".join(rules) or ANY_TOOL_RULE
