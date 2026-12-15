from app.chat_knowledge import save_reply

STOPPED_TEXT = "— انقطع الرد هنا."


def keep_unfinished_turn(connection):
    if connection.pending is None:
        return
    request, question_id = connection.pending
    connection.pending = None
    said_so_far = "".join(connection.reply_parts).strip()
    reply_text = f"{said_so_far}\n\n{STOPPED_TEXT}" if said_so_far else STOPPED_TEXT
    save_reply(request["chat_id"], connection.account, question_id, request["shown_text"], reply_text)
