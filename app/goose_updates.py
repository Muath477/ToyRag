import json

TOOL_INPUT_LIMIT = 20000
ASK_EACH_TIME = ("command", "to", "enabled")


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
        return raw_input
    return json.dumps(raw_input, ensure_ascii=False, indent=2)


def shorten_tool_input(full_input):
    hidden_characters = max(len(full_input) - TOOL_INPUT_LIMIT, 0)
    if hidden_characters == 0:
        return full_input, 0
    half = TOOL_INPUT_LIMIT // 2
    marker = f"\n… ({hidden_characters} حرف مخفي) …\n"
    return full_input[:half] + marker + full_input[-half:], hidden_characters


def must_ask_each_time(tool_call):
    raw_input = tool_call.get("rawInput")
    if "whatsapp" in str(tool_call.get("title")).lower():
        return True
    return isinstance(raw_input, dict) and any(name in raw_input for name in ASK_EACH_TIME)


def read_options(params, tool_call):
    options = []
    for option in params.get("options", []):
        if option.get("kind") == "allow_always" and must_ask_each_time(tool_call):
            continue
        option_id = str(option.get("optionId", ""))
        name = str(option.get("name") or option_id)
        options.append({"id": option_id, "name": name, "kind": str(option.get("kind", ""))})
    return options


def read_permission_request(params):
    tool_call = find_tool_call(params)
    title = params.get("title") or tool_call.get("title") or "أداة"
    shown_input, hidden_characters = shorten_tool_input(read_tool_input(tool_call))
    return {
        "title": str(title), "input": shown_input,
        "hiddenCharacters": hidden_characters, "options": read_options(params, tool_call),
    }


def make_permission_answer(permission_request, chosen_option_id):
    for option in permission_request["options"]:
        if option["id"] == chosen_option_id:
            return {"outcome": {"outcome": "selected", "optionId": chosen_option_id}}
    return {"outcome": {"outcome": "cancelled"}}


def read_json_line(line):
    if not line.strip().startswith(b"{"):
        return None
    try:
        return json.loads(line)
    except ValueError:
        return None


def read_error_text(error):
    error_data = error.get("data") if isinstance(error.get("data"), dict) else {}
    return str(error_data.get("details") or error.get("message", "goose error"))
