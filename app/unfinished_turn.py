from app.chat_knowledge import save_reply
from app.error_text import explain_problem, is_trouble_reply

STOPPED_TEXT = "— انقطع الرد هنا."
STOPPED_BY_USER_TEXT = "— وقّفت الرد هنا."


def keep_unfinished_turn(connection, ending=STOPPED_TEXT):
    if connection.pending is None:
        return
    request, question_id = connection.pending
    connection.pending = None
    said_so_far = "".join(connection.reply_parts).strip()
    if is_trouble_reply(said_so_far):
        said_so_far = explain_problem(said_so_far)
    reply_text = f"{said_so_far}\n\n{ending}" if said_so_far else ending
    save_reply(request["chat_id"], connection.account, question_id, request["shown_text"], reply_text)
