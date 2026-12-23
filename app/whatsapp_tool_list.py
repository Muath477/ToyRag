from app import whatsapp_chat_tools, whatsapp_tools

NO_INPUT = {"type": "object", "properties": {}}
REPORT_INPUT = {"type": "object", "properties": {"limit": {"type": "integer", "minimum": 1, "maximum": 50}}}
SEND_TO = (
    "Phone number, or the exact 'name (number)' or 'group (قروب)' text a former answer gave. "
    "A bare name sends nothing: it answers with the matches to pick from."
)
SEND_INPUT = {
    "type": "object",
    "properties": {
        "to": {"type": "string", "description": SEND_TO},
        "text": {"type": "string", "description": "Message text, written as the user asked"},
    },
    "required": ["to", "text"],
}
READ_INPUT = {
    "type": "object",
    "properties": {"to": {"type": "string"}, "limit": {"type": "integer", "minimum": 1, "maximum": 30}},
    "required": ["to"],
}
STATUS_INPUT = {"type": "object", "properties": {"text": {"type": "string"}}}
SETTINGS_INPUT = {
    "type": "object",
    "properties": {
        "enabled": {"type": "boolean", "description": "Turn the automatic replies on or off"},
        "start_hour": {"type": "integer", "minimum": 0, "maximum": 23, "description": "Hour replies start, Riyadh time"},
        "end_hour": {"type": "integer", "minimum": 0, "maximum": 23, "description": "Hour replies stop, Riyadh time"},
        "model": {"type": "string", "description": "Model id that writes the replies"},
        "instructions": {"type": "string", "description": "Topics and rules for the replies"},
        "say_it_is_automatic": {"type": "boolean", "description": "Start each reply with a note that it is automatic"},
        "automatic_note": {"type": "string", "description": "Text of that note"},
    },
}

WHATSAPP_TOOLS = [
    ("connect_whatsapp", "Link the user's WhatsApp with a QR code shown in the chat.", NO_INPUT, whatsapp_tools.connect_whatsapp),
    ("disconnect_whatsapp", "Unlink WhatsApp and stop automatic replies.", NO_INPUT, whatsapp_tools.disconnect_whatsapp),
    ("learn_whatsapp_style", "Read the user's own WhatsApp messages and learn how they reply.", NO_INPUT, whatsapp_tools.learn_whatsapp_style),
    ("set_whatsapp_auto_reply", "Show or change the automatic reply settings. Call with no input to show them.", SETTINGS_INPUT, whatsapp_tools.set_whatsapp_auto_reply),
    ("send_whatsapp_message", "Send a WhatsApp message the user asked for to one contact or group.", SEND_INPUT, whatsapp_chat_tools.send_whatsapp_text),
    ("read_whatsapp_chat", "Read the latest WhatsApp messages with one contact or group.", READ_INPUT, whatsapp_chat_tools.read_whatsapp_chat),
    ("post_whatsapp_status", "Post a WhatsApp status update.", STATUS_INPUT, whatsapp_chat_tools.post_whatsapp_status),
    ("show_whatsapp_report", "Show the latest automatic replies that were sent.", REPORT_INPUT, whatsapp_tools.show_whatsapp_report),
]


def list_tool_cards():
    return [{"name": name, "description": about, "inputSchema": schema} for name, about, schema, _ in WHATSAPP_TOOLS]


def find_tool_action(name):
    for tool_name, _, _, action in WHATSAPP_TOOLS:
        if tool_name == name:
            return action
    return None
