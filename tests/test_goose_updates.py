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
    new_shape = {"subject": {"type": "tool_call", "toolCall": {"title": "Run tests"}}, "options": options}
    expected = {"title": "Run tests", "options": [{"id": "ok", "name": "Allow", "kind": "allow_once"}]}
    assert read_permission_request(old_shape) == expected
    assert read_permission_request(new_shape) == expected


def test_unknown_option_cancels_the_request():
    permission_request = {"title": "Run", "options": [{"id": "ok", "name": "Allow", "kind": "allow_once"}]}
    assert make_permission_answer(permission_request, "ok")["outcome"]["optionId"] == "ok"
    assert make_permission_answer(permission_request, "hacked") == {"outcome": {"outcome": "cancelled"}}
    assert make_permission_answer(permission_request, None) == {"outcome": {"outcome": "cancelled"}}
