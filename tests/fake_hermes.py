import json
import os
import sys

SMALL_CONTEXT_ERROR = {"code": -32603, "message": "Internal error", "data": {"details": "below the minimum 64,000"}}


def send(message):
    sys.stdout.write(json.dumps(message, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def read_model_settings():
    with open(os.path.join(os.environ["HERMES_HOME"], "config.yaml"), encoding="utf-8") as config_file:
        return json.load(config_file)["model"]


def answer_prompt(request):
    model_settings = read_model_settings()
    text = f"hermes {model_settings['default']}: {request['params']['prompt'][0]['text']}"
    update = {"sessionUpdate": "agent_message_chunk", "content": {"type": "text", "text": text}}
    params = {"sessionId": request["params"]["sessionId"], "update": update}
    send({"jsonrpc": "2.0", "method": "session/update", "params": params})
    send({"jsonrpc": "2.0", "id": request["id"], "result": {"stopReason": "end_turn"}})


def answer_new_session(request):
    if read_model_settings()["default"].startswith("tiny"):
        send({"jsonrpc": "2.0", "id": request["id"], "error": SMALL_CONTEXT_ERROR})
    else:
        send({"jsonrpc": "2.0", "id": request["id"], "result": {"sessionId": "hermes-session"}})


for line in sys.stdin:
    request = json.loads(line)
    if request["method"] == "initialize":
        send({"jsonrpc": "2.0", "id": request["id"], "result": {"protocolVersion": 1}})
    elif request["method"] == "session/new":
        answer_new_session(request)
    elif request["method"] == "session/prompt":
        answer_prompt(request)
