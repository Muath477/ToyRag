from app.goose_updates import make_permission_answer, read_permission_request
from app.goose_updates import read_reply_text, read_tool_update


def test_reply_text_is_read_from_message_chunk():
    update = {"sessionUpdate": "agent_message_chunk", "content": {"type": "text", "text": "hi"}}
    assert read_reply_text(update) == "hi"


def test_other_updates_have_no_reply_text():
    assert read_reply_text({"sessionUpdate": "tool_call", "title": "Run"}) == ""


def test_tool_update_is_read():
    update = {"sessionUpdate": "tool_call_update", "toolCallId": "t1", "status": "completed"}
    assert read_tool_update(update) == {"id": "t1", "title": "", "status": "completed"}


def test_permission_request_reads_new_and_old_shapes():
    options = [{"optionId": "ok", "name": "Allow", "kind": "allow_once"}]
    old_shape = {"toolCall": {"title": "Run tests"}, "options": options}
    subject = {"type": "tool_call", "toolCall": {"title": "Run tests"}}
    new_shape = {"subject": subject, "options": options}
    expected_options = [{"id": "ok", "name": "Allow", "kind": "allow_once"}]
    expected = {"title": "Run tests", "input": "", "options": expected_options}
    assert read_permission_request(old_shape) == expected
    assert read_permission_request(new_shape) == expected


def test_unknown_option_cancels_the_request():
    options = [{"id": "ok", "name": "Allow", "kind": "allow_once"}]
    permission_request = {"title": "Run", "options": options}
    cancelled = {"outcome": {"outcome": "cancelled"}}
    assert make_permission_answer(permission_request, "ok")["outcome"]["optionId"] == "ok"
    assert make_permission_answer(permission_request, "hacked") == cancelled
    assert make_permission_answer(permission_request, None) == cancelled


def test_permission_request_shows_tool_input():
    tool_call = {"title": "shell", "rawInput": {"command": "rm -rf build"}}
    permission = read_permission_request({"toolCall": tool_call, "options": []})
    assert '"command": "rm -rf build"' in permission["input"]


def test_long_tool_input_is_cut():
    tool_call = {"title": "write", "rawInput": "x" * 5000}
    permission = read_permission_request({"toolCall": tool_call, "options": []})
    assert len(permission["input"]) == 2000
