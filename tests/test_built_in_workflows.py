from app.agent_library import list_agents
from app.workflow_library import list_workflows


def test_built_in_workflows_use_built_in_agents():
    agent_names = {agent["name"] for agent in list_agents("agents", "no-plugins")}
    workflows = list_workflows("workflows", "no-workflows")
    assert len(workflows) == 8
    for workflow in workflows:
        assert workflow["description"]
        for step in workflow["steps"]:
            assert step["agent"] in agent_names
            assert step["task"]
