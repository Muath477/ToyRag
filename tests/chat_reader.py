MESSAGE_LIMIT = 1000


def read_reply(socket):
    reply = ""
    events = []
    for _ in range(MESSAGE_LIMIT):
        message = socket.receive_json()
        if message["type"] == "text":
            reply += message["text"]
        elif message["type"] in ("done", "error", "permission"):
            return reply, message, events
        else:
            events.append(message)
    raise AssertionError("the chat never sent done, error or permission")
