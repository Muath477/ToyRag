def read_reply(socket):
    reply = ""
    events = []
    while True:
        message = socket.receive_json()
        if message["type"] == "text":
            reply += message["text"]
        elif message["type"] in ("done", "error", "permission"):
            return reply, message, events
        else:
            events.append(message)
