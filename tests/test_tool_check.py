import httpx

from app import tool_check
from app.tool_check import case_passed, load_cases, main, run_score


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


def test_extra_tool_calls_fail():
    case = {"tool": "read_file", "args": {"path": "notes.txt"}}
    message = tool_message("read_file", {"path": "notes.txt"})
    extra_call = {"function": {"name": "run_command", "arguments": {"command": "rm notes.txt"}}}
    message["tool_calls"].append(extra_call)
    assert not case_passed(case, message)


def test_no_tool_case_passes_only_without_a_call():
    case = {"tool": None, "args": {}}
    assert case_passed(case, {"content": "Paris"})
    assert not case_passed(case, tool_message("search_web", {"query": "capital"}))


def test_cases_file_has_twenty_cases_and_known_tools():
    tools, cases = load_cases()
    tool_names = {tool["function"]["name"] for tool in tools}
    no_tool_cases = [case for case in cases if case["tool"] is None]
    assert len(cases) == 20
    assert len(no_tool_cases) >= 3
    assert all(case["tool"] in tool_names or case["tool"] is None for case in cases)


def test_jeddah_case_accepts_both_spellings():
    cases = load_cases()[1]
    jeddah_case = [case for case in cases if "جدة" in case["ask"]][0]
    assert case_passed(jeddah_case, tool_message("get_weather", {"city": "Jeddah"}))
    assert case_passed(jeddah_case, tool_message("get_weather", {"city": "Jedda"}))


def test_score_passes_at_sixty_five_percent():
    assert run_score(26, 40) == "pass"
    assert run_score(25, 40) == "fail"


def test_bad_command_line_prints_usage(capsys):
    assert main(["tool_check"]) == 2
    assert main(["tool_check", "qwen3", "zero"]) == 2
    assert main(["tool_check", "qwen3", "0"]) == 2
    assert main(["tool_check", "--help"]) == 2
    assert "usage: python -m app.tool_check MODEL [ROUNDS]" in capsys.readouterr().out


def test_slow_answer_counts_as_miss(monkeypatch, capsys):
    def slow_model(model, tools, case):
        raise httpx.ReadTimeout("slow")

    monkeypatch.setattr(tool_check, "ask_model", slow_model)
    assert main(["tool_check", "qwen3", "1"]) == 0
    output = capsys.readouterr().out
    assert "counted as miss" in output
    assert "qwen3: 0/20 fail" in output


def test_ollama_down_prints_clear_error(monkeypatch, capsys):
    monkeypatch.setattr(tool_check.settings, "OLLAMA_URL", "http://127.0.0.1:9")
    assert main(["tool_check", "qwen3", "1"]) == 1
    assert "Ollama at http://127.0.0.1:9 failed" in capsys.readouterr().out
