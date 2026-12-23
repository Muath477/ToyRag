from app.agent_library import add_agent_to_prompt, list_agents, load_agent


def write_agent(folder, name, tools_line, body="Find the bug."):
    folder.mkdir(parents=True, exist_ok=True)
    text = f"---\nname: {name}\ndescription: Fix bugs\n{tools_line}---\n\n{body}\n"
    (folder / f"{name}.md").write_text(text, encoding="utf-8")


def test_built_in_agent_gets_folder_as_category(tmp_path):
    write_agent(tmp_path / "agents" / "coding", "bug-finder", "tools: files, shell\n")
    agents = list_agents(str(tmp_path / "agents"), str(tmp_path / "no-plugins"))
    expected_card = {"name": "bug-finder", "description": "Fix bugs", "category": "coding"}
    assert agents == [{**expected_card, "tools": ["files", "shell"]}]


def test_plugin_agent_gets_plugin_name_first(tmp_path):
    write_agent(tmp_path / "plugins" / "code" / "agents", "code-writer", "tools: Read, Edit\n")
    agents = list_agents(str(tmp_path / "no-agents"), str(tmp_path / "plugins"))
    assert agents[0]["name"] == "code:code-writer"
    assert agents[0]["category"] == "code"


def test_plugin_markdown_outside_agents_folder_is_skipped(tmp_path):
    write_agent(tmp_path / "plugins" / "code" / "skills", "not-an-agent", "")
    assert list_agents(str(tmp_path / "no-agents"), str(tmp_path / "plugins")) == []


def test_tools_given_as_list_are_read(tmp_path):
    write_agent(tmp_path / "agents" / "coding", "lister", "tools:\n  - Read\n  - Grep\n")
    agent = load_agent(str(tmp_path / "agents"), str(tmp_path / "no-plugins"), "lister")
    assert agent["tools"] == ["Read", "Grep"]


def test_agent_without_body_is_skipped(tmp_path):
    write_agent(tmp_path / "agents" / "coding", "empty", "", body="")
    assert list_agents(str(tmp_path / "agents"), str(tmp_path / "no-plugins")) == []


def test_unknown_agent_returns_none(tmp_path):
    write_agent(tmp_path / "agents" / "coding", "bug-finder", "")
    agents_folder = str(tmp_path / "agents")
    assert load_agent(agents_folder, str(tmp_path / "no-plugins"), "../bug-finder") is None


def test_agent_with_no_tools_tells_model_not_to_call_tools(tmp_path):
    write_agent(tmp_path / "agents" / "writing", "editor", "tools: none\n")
    agent = load_agent(str(tmp_path / "agents"), str(tmp_path / "no-plugins"), "editor")
    prompt = add_agent_to_prompt(agent, "صحح النص")
    assert "Do not call any tool." in prompt
    assert prompt.endswith("صحح النص")


def test_agent_with_tools_names_only_those_tools(tmp_path):
    write_agent(tmp_path / "agents" / "coding", "bug-finder", "tools: files, shell\n")
    agent = load_agent(str(tmp_path / "agents"), str(tmp_path / "no-plugins"), "bug-finder")
    tool_rule = "Use only these tools, and only when the task needs them: shell, tree, read_image, write, edit."
    assert tool_rule in add_agent_to_prompt(agent, "hi")


def test_agent_without_tools_line_may_use_any_tool(tmp_path):
    write_agent(tmp_path / "agents" / "coding", "helper", "")
    agent = load_agent(str(tmp_path / "agents"), str(tmp_path / "no-plugins"), "helper")
    assert agent["tools"] == ["any"]
    assert "You may use the tools you have" in add_agent_to_prompt(agent, "hi")


def test_agent_file_saved_with_byte_order_mark_is_read(tmp_path):
    folder = tmp_path / "agents" / "coding"
    folder.mkdir(parents=True)
    text = "---\nname: marked\ndescription: d\n---\nFind the bug."
    (folder / "marked.md").write_text(text, encoding="utf-8-sig")
    agent = load_agent(str(tmp_path / "agents"), str(tmp_path / "no-plugins"), "marked")
    assert agent["instructions"] == "Find the bug."
