import json
import sys

CHATS = [
    {"jid": "111@s.whatsapp.net", "name": "Sara", "is_group": False, "last_message_time": "2026-12-13T20:30:00.000Z",
     "last_message_preview": "وينك؟", "last_is_from_me": False},
    {"jid": "222@g.us", "name": "Family", "is_group": True, "last_message_time": "2026-12-13T20:31:00.000Z",
     "last_message_preview": "هلا", "last_is_from_me": False},
    {"jid": "333@s.whatsapp.net", "name": "Omar", "is_group": False, "last_message_time": "2026-12-13T20:32:00.000Z",
     "last_message_preview": "تمام", "last_is_from_me": True},
    {"jid": "status@broadcast", "name": "Status", "is_group": False, "last_message_time": "2026-12-13T20:33:00.000Z",
     "last_message_preview": "صورة", "last_is_from_me": False},
    {"jid": "444@newsletter", "name": "Channel", "is_group": False, "last_message_time": "2026-12-13T20:33:00.000Z",
     "last_message_preview": "خبر", "last_is_from_me": False},
    {"jid": "555@s.whatsapp.net", "name": "Late", "is_group": False, "last_message_time": "2026-12-13T19:50:00.000Z",
     "last_message_preview": "صاحي؟", "last_is_from_me": False},
]
MESSAGES = [
    {"content": "هلا والله", "timestamp": "2026-12-13T20:00:00.000Z", "is_from_me": True},
    {"content": "وينك؟", "timestamp": "2026-12-13T20:30:00.000Z", "is_from_me": False},
]


def answer_tool(name, arguments, sent_file):
    if name == "list_chats":
        return json.dumps(CHATS)
    if name == "list_messages":
        return json.dumps(list(reversed(MESSAGES)))
    with open(sent_file, "a", encoding="utf-8") as sent:
        sent.write(json.dumps(arguments, ensure_ascii=False) + "\n")
    return "Message sent"


def answer(message, sent_file):
    if message["method"] == "initialize":
        return {"protocolVersion": "2025-03-26", "capabilities": {}}
    params = message["params"]
    text = answer_tool(params["name"], params["arguments"], sent_file)
    return {"content": [{"type": "text", "text": text}]}


for line in sys.stdin:
    message = json.loads(line)
    if "id" in message:
        reply = {"jsonrpc": "2.0", "id": message["id"], "result": answer(message, sys.argv[1])}
        print(json.dumps(reply), flush=True)
