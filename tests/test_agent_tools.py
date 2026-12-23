from app.agent_tools import ANY_TOOL_RULE, NO_TOOL_RULE, NO_WEB_RULE, write_tool_rule

SEARCH_SERVER = {"name": "finder", "command": "npx", "args": ["-y", "tavily-mcp"]}
OTHER_SERVER = {"name": "notes", "url": "https://notes.example.com/mcp"}


def test_declared_names_become_tools_the_engine_has():
    assert "them: shell, tree, read_image, write, edit." in write_tool_rule(["files"])
    assert "them: shell, read_image." in write_tool_rule(["Read", "Bash(git:*)", "Task"])


def test_web_without_a_search_server_says_so():
    assert write_tool_rule(["web"], [OTHER_SERVER]) == NO_WEB_RULE
    assert NO_WEB_RULE in write_tool_rule(["files", "web"])


def test_web_names_the_search_server():
    rule = write_tool_rule(["web"], [OTHER_SERVER, SEARCH_SERVER])
    assert "the MCP server finder" in rule
    assert "notes" not in rule and NO_WEB_RULE not in rule


def test_none_any_and_unknown_names():
    assert write_tool_rule(["none"], [SEARCH_SERVER]) == NO_TOOL_RULE
    assert write_tool_rule(["any"]) == ANY_TOOL_RULE
    assert write_tool_rule(["Task"]) == ANY_TOOL_RULE
