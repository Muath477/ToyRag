import json
import os
import re
import sys

session_servers = []


def send(message):
    sys.stdout.write(json.dumps(message, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def send_update(session_id, update):
    send({"jsonrpc": "2.0", "method": "session/update", "params": {"sessionId": session_id, "update": update}})


def send_chunk(session_id, text):
    send_update(session_id, {"sessionUpdate": "agent_message_chunk", "content": {"type": "text", "text": text}})


def ask_permission(session_id):
    send_update(session_id, {"sessionUpdate": "tool_call", "toolCallId": "t1", "title": "List files", "status": "pending"})
    options = [{"optionId": "allow", "name": "Allow", "kind": "allow_once"}]
    options.append({"optionId": "reject", "name": "Reject", "kind": "reject_once"})
    tool_call = {"toolCallId": "t1", "title": "List files"}
    params = {"sessionId": session_id, "toolCall": tool_call, "options": options}
    send({"jsonrpc": "2.0", "id": "permission-1", "method": "session/request_permission", "params": params})
    answer_line = sys.stdin.readline()
    if not answer_line:
        sys.exit(0)
    outcome = json.loads(answer_line)["result"]["outcome"]
    send_chunk(session_id, outcome.get("optionId", outcome["outcome"]))


def refuse_unknown(request):
    if "id" in request:
        error = {"code": -32601, "message": "unknown method"}
        send({"jsonrpc": "2.0", "id": request["id"], "error": error})


def answer_prompt(request):
    session_id = request["params"]["sessionId"]
    full_text = request["params"]["prompt"][0]["text"]
    prompt_blocks = r"^(?:<account>.*?</account>\n\n|<sources>.*?from what you know\.\n\n|<voice>.*?</voice>\n\n)+"
    user_text = re.sub(prompt_blocks, "", full_text, flags=re.S)
    if user_text.endswith("show account"):
        send_chunk(session_id, full_text)
    elif user_text.endswith("use a tool"):
        ask_permission(session_id)
    elif user_text.endswith("count servers"):
        send_chunk(session_id, f"servers: {len(session_servers)}")
    else:
        send_chunk(session_id, os.environ["GOOSE_MODEL"] + ": ")
        send_chunk(session_id, user_text)
    send({"jsonrpc": "2.0", "id": request["id"], "result": {"stopReason": "end_turn"}})


while True:
    line = sys.stdin.readline()
    if not line:
        break
    request = json.loads(line)
    if request["method"] == "initialize":
        send({"jsonrpc": "2.0", "id": request["id"], "result": {"protocolVersion": 1}})
    elif request["method"] == "session/new":
        session_servers = request["params"]["mcpServers"]
        send({"jsonrpc": "2.0", "id": request["id"], "result": {"sessionId": "fake-session"}})
    elif request["method"] == "session/prompt":
        answer_prompt(request)
    else:
        refuse_unknown(request)
