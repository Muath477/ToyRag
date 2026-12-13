import os

from app.agent_library import find_built_in_agents

AGENTS_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), "agents")
KNOWN_TOOLS = {"none", "files", "shell", "web"}
MAX_PROMPT_LENGTH = 1200


def count_by_category(agents):
    counts = {}
    for agent in agents:
        counts[agent["category"]] = counts.get(agent["category"], 0) + 1
    return counts


def test_there_are_200_built_in_agents_in_10_categories():
    agents = find_built_in_agents(AGENTS_FOLDER)
    assert len(agents) == 200
    assert sorted(set(count_by_category(agents).values())) == [20]
    assert len(count_by_category(agents)) == 10


def test_agent_names_are_unique_and_match_file_names():
    agents = find_built_in_agents(AGENTS_FOLDER)
    names = [agent["name"] for agent in agents]
    assert len(names) == len(set(names))
    for agent in agents:
        assert os.path.isfile(os.path.join(AGENTS_FOLDER, agent["category"], agent["name"] + ".md"))


def test_every_agent_has_description_known_tools_and_short_prompt():
    for agent in find_built_in_agents(AGENTS_FOLDER):
        assert agent["description"], agent["name"]
        assert set(agent["tools"]) <= KNOWN_TOOLS, agent["name"]
        assert len(agent["instructions"]) <= MAX_PROMPT_LENGTH, agent["name"]
        assert "Job:" in agent["instructions"] and "Output:" in agent["instructions"], agent["name"]
