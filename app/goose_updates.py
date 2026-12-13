import json

TOOL_INPUT_LIMIT = 2000


def read_reply_text(update):
    if update.get("sessionUpdate") != "agent_message_chunk":
        return ""
    content = update.get("content", {})
    if content.get("type") != "text":
        return ""
    return content.get("text", "")


def read_tool_update(update):
    if update.get("sessionUpdate") not in ("tool_call", "tool_call_update"):
        return None
    return {
        "id": str(update.get("toolCallId", "")),
        "title": str(update.get("title") or ""),
        "status": str(update.get("status") or ""),
    }


def find_tool_call(params):
    if "toolCall" in params:
        return params["toolCall"]
    subject = params.get("subject") or {}
    return subject.get("toolCall") or {}


def read_tool_input(tool_call):
    raw_input = tool_call.get("rawInput")
    if raw_input is None:
        return ""
    if isinstance(raw_input, str):
        return raw_input[:TOOL_INPUT_LIMIT]
    return json.dumps(raw_input, ensure_ascii=False, indent=2)[:TOOL_INPUT_LIMIT]


def read_permission_request(params):
    tool_call = find_tool_call(params)
    title = params.get("title") or tool_call.get("title") or "goose wants to use a tool"
    options = []
    for option in params.get("options", []):
        option_id = str(option.get("optionId", ""))
        name = str(option.get("name") or option_id)
        options.append({"id": option_id, "name": name, "kind": str(option.get("kind", ""))})
    return {"title": str(title), "input": read_tool_input(tool_call), "options": options}


def make_permission_answer(permission_request, chosen_option_id):
    for option in permission_request["options"]:
        if option["id"] == chosen_option_id:
            return {"outcome": {"outcome": "selected", "optionId": chosen_option_id}}
    return {"outcome": {"outcome": "cancelled"}}
