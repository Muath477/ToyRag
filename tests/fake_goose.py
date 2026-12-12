import json
import os
import sys


def send(message):
    sys.stdout.write(json.dumps(message, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def send_chunk(session_id, text):
    update = {"sessionUpdate": "agent_message_chunk", "content": {"type": "text", "text": text}}
    send({"jsonrpc": "2.0", "method": "session/update", "params": {"sessionId": session_id, "update": update}})


def answer_prompt(request):
    session_id = request["params"]["sessionId"]
    user_text = request["params"]["prompt"][0]["text"]
    send_chunk(session_id, os.environ["GOOSE_MODEL"] + ": ")
    send_chunk(session_id, user_text)
    send({"jsonrpc": "2.0", "id": request["id"], "result": {"stopReason": "end_turn"}})


for line in sys.stdin:
    request = json.loads(line)
    if request["method"] == "initialize":
        send({"jsonrpc": "2.0", "id": request["id"], "result": {"protocolVersion": 1}})
    elif request["method"] == "session/new":
        send({"jsonrpc": "2.0", "id": request["id"], "result": {"sessionId": "fake-session"}})
    elif request["method"] == "session/prompt":
        answer_prompt(request)
