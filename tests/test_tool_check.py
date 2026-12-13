from app.tool_check import case_passed, load_cases, run_score


def tool_message(name, arguments):
    return {"content": "", "tool_calls": [{"function": {"name": name, "arguments": arguments}}]}


def test_right_tool_and_arguments_pass():
    case = {"tool": "read_file", "args": {"path": "notes.txt"}}
    assert case_passed(case, tool_message("read_file", {"path": "./Notes.txt"}))


def test_wrong_tool_or_missing_argument_fails():
    case = {"tool": "read_file", "args": {"path": "notes.txt"}}
    assert not case_passed(case, tool_message("run_command", {"command": "cat notes.txt"}))
    assert not case_passed(case, tool_message("read_file", {"path": "todo.md"}))
    assert not case_passed(case, {"content": "I read it."})


def test_no_tool_case_passes_only_without_a_call():
    case = {"tool": None, "args": {}}
    assert case_passed(case, {"content": "Paris"})
    assert not case_passed(case, tool_message("search_web", {"query": "capital"}))


def test_cases_file_has_twenty_cases_and_known_tools():
    tools, cases = load_cases()
    tool_names = {tool["function"]["name"] for tool in tools}
    assert len(cases) == 20
    assert all(case["tool"] in tool_names or case["tool"] is None for case in cases)


def test_score_passes_at_sixty_five_percent():
    assert run_score(26, 40) == "pass"
    assert run_score(25, 40) == "fail"
