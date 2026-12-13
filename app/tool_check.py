import json
import os
import sys

import httpx

from app import settings

CASES_FILE = os.path.join(os.path.dirname(__file__), "tool_cases.json")
PASS_SHARE = 0.65
DEFAULT_ROUNDS = 2
ANSWER_SECONDS = 600
ANSWER_TIMEOUT = httpx.Timeout(ANSWER_SECONDS, connect=10)
USAGE = "usage: python -m app.tool_check MODEL [ROUNDS]"


def load_cases():
    with open(CASES_FILE, encoding="utf-8") as cases_file:
        saved = json.load(cases_file)
    return saved["tools"], saved["cases"]


def arguments_match(expected, arguments):
    for key, value in expected.items():
        if value.lower() not in str(arguments.get(key, "")).lower():
            return False
    return True


def case_passed(case, message):
    calls = message.get("tool_calls") or []
    if case["tool"] is None:
        return len(calls) == 0
    if len(calls) != 1:
        return False
    call = calls[0].get("function", {})
    if call.get("name") != case["tool"]:
        return False
    return arguments_match(case["args"], call.get("arguments") or {})


def ask_model(model, tools, case):
    body = {
        "model": model,
        "messages": [{"role": "user", "content": case["ask"]}],
        "tools": tools,
        "stream": False,
    }
    response = httpx.post(f"{settings.OLLAMA_URL}/api/chat", json=body, timeout=ANSWER_TIMEOUT)
    response.raise_for_status()
    return response.json().get("message", {})


def case_right(model, tools, case):
    try:
        message = ask_model(model, tools, case)
    except httpx.TimeoutException:
        print(f"no answer after {ANSWER_SECONDS}s, counted as miss")
        return False
    return case_passed(case, message)


def run_score(passed, total):
    return "pass" if passed >= total * PASS_SHARE else "fail"


def check_model(model, rounds):
    tools, cases = load_cases()
    passed = 0
    for round_number in range(1, rounds + 1):
        for case in cases:
            right = case_right(model, tools, case)
            passed += right
            mark = "miss"
            if right:
                mark = "ok  "
            print(f"round {round_number} | {mark} | {case['ask']}")
    total = len(cases) * rounds
    print(f"{model}: {passed}/{total} {run_score(passed, total)}")


def read_rounds(arguments):
    if len(arguments) not in (2, 3) or arguments[1] in ("-h", "--help"):
        return None
    if len(arguments) == 2:
        return DEFAULT_ROUNDS
    if not arguments[2].isdigit() or int(arguments[2]) < 1:
        return None
    return int(arguments[2])


def main(arguments):
    rounds = read_rounds(arguments)
    if rounds is None:
        print(USAGE)
        return 2
    try:
        check_model(arguments[1], rounds)
    except httpx.HTTPError as error:
        print(f"Ollama at {settings.OLLAMA_URL} failed: {error}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
