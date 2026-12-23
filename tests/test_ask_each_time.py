import pytest

from app.goose_updates import read_permission_request

OPTIONS = [
    {"optionId": "always", "kind": "allow_always", "name": "Always"},
    {"optionId": "once", "kind": "allow_once", "name": "Once"},
]


def offered(raw_input):
    request = read_permission_request({"toolCall": {"title": "tool", "rawInput": raw_input}, "options": OPTIONS})
    return [option["kind"] for option in request["options"]]


@pytest.mark.parametrize("raw_input", [{"command": "ls"}, {"to": "966500000000", "text": "hi"}])
def test_commands_and_messages_are_asked_each_time(raw_input):
    assert offered(raw_input) == ["allow_once"]


def test_other_tools_can_be_allowed_always():
    assert offered({"path": "a.py"}) == ["allow_always", "allow_once"]
