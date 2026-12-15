from app.chat_knowledge import save_reply
from app.error_text import explain_problem


def keep_failed_turn(account, request, question_id, said_so_far, problem):
    trouble = explain_problem(str(problem))
    said_so_far = said_so_far.strip()
    reply_text = f"{said_so_far}\n\n{trouble}" if said_so_far else trouble
    save_reply(request["chat_id"], account, question_id, request["shown_text"], reply_text)
    return reply_text
