import json
import os
import re
import sys
import time

session_servers = []
session_folder = "."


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


def write_file(session_id, user_text):
    file_name = user_text.split("write file ")[1]
    with open(os.path.join(session_folder, file_name), "w", encoding="utf-8") as new_file:
        new_file.write("hello")
    send_chunk(session_id, "done")


def think_for_long(session_id):
    send_chunk(session_id, "half ")
    time.sleep(60)


def fail_now(request):
    closing = "Please retry if you think this is a transient or recoverable error."
    note = f"Ran into this error: llama-server process has terminated: signal: killed.\n\n{closing}"
    send_chunk(request["params"]["sessionId"], note)
    send({"jsonrpc": "2.0", "id": request["id"], "error": {"code": -32603, "message": note}})


def refuse_unknown(request):
    if "id" in request:
        error = {"code": -32601, "message": "unknown method"}
        send({"jsonrpc": "2.0", "id": request["id"], "error": error})


def answer_prompt(request):
    session_id = request["params"]["sessionId"]
    full_text = request["params"]["prompt"][0]["text"]
    prompt_blocks = r"^(?:<account>.*?</account>\n\n|<sources>.*?from what you know\.\n\n|<voice>.*?</voice>\n\n)+"
    user_text = re.sub(prompt_blocks, "", full_text, flags=re.S)
    if user_text.endswith("fail now"):
        fail_now(request)
        return
    if user_text.endswith("show account"):
        send_chunk(session_id, full_text)
    elif user_text.endswith("use a tool"):
        ask_permission(session_id)
    elif "write file " in user_text:
        write_file(session_id, user_text)
    elif user_text.endswith("think for long"):
        think_for_long(session_id)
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
        session_folder = request["params"]["cwd"]
        send({"jsonrpc": "2.0", "id": request["id"], "result": {"sessionId": "fake-session"}})
    elif request["method"] == "session/prompt":
        answer_prompt(request)
    else:
        refuse_unknown(request)
