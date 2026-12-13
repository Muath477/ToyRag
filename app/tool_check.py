import json
import os
import sys

import httpx

from app import settings

CASES_FILE = os.path.join(os.path.dirname(__file__), "tool_cases.json")
PASS_SHARE = 0.65


def load_cases():
    with open(CASES_FILE, encoding="utf-8") as cases_file:
        saved = json.load(cases_file)
    return saved["tools"], saved["cases"]


def first_call(message):
    calls = message.get("tool_calls") or []
    if not calls:
        return None
    return calls[0].get("function", {})


def arguments_match(expected, arguments):
    for key, value in expected.items():
        if value.lower() not in str(arguments.get(key, "")).lower():
            return False
    return True


def case_passed(case, message):
    call = first_call(message)
    if case["tool"] is None:
        return call is None
    if call is None or call.get("name") != case["tool"]:
        return False
    return arguments_match(case["args"], call.get("arguments") or {})


def ask_model(model, tools, case):
    body = {
        "model": model,
        "messages": [{"role": "user", "content": case["ask"]}],
        "tools": tools,
        "stream": False,
    }
    response = httpx.post(f"{settings.OLLAMA_URL}/api/chat", json=body, timeout=600)
    response.raise_for_status()
    return response.json().get("message", {})


def run_score(passed, total):
    return "pass" if passed >= total * PASS_SHARE else "fail"


def check_model(model, rounds):
    tools, cases = load_cases()
    passed = 0
    for round_number in range(1, rounds + 1):
        for case in cases:
            right = case_passed(case, ask_model(model, tools, case))
            passed += right
            print(f"round {round_number} | {'ok  ' if right else 'miss'} | {case['ask']}")
    total = len(cases) * rounds
    print(f"{model}: {passed}/{total} {run_score(passed, total)}")


if __name__ == "__main__":
    rounds = int(sys.argv[2]) if len(sys.argv) > 2 else 2
    check_model(sys.argv[1], rounds)
