from app.chat_knowledge import save_reply
from app.error_text import CONTEXT_FULL_TEXT, EMPTY_REPLY_TEXT, explain_problem, is_context_full, is_trouble_reply
from app.source_prompt import used_numbers
from app.turn_files import report_files


async def finish_turn(connection, request, question_id):
    reply_text = "".join(connection.reply_parts)
    if is_context_full(reply_text):
        reply_text = CONTEXT_FULL_TEXT
        await connection.send({"type": "error", "text": reply_text})
    elif not reply_text.strip():
        reply_text = EMPTY_REPLY_TEXT
        await connection.send({"type": "error", "text": reply_text})
    elif is_trouble_reply(reply_text):
        reply_text = explain_problem(reply_text)
        await connection.send({"type": "error", "text": reply_text})
    sources = request.get("sources", [])
    if sources:
        await connection.send({"type": "citations", "used": used_numbers(reply_text, sources)})
    report = await report_files(connection, request, reply_text)
    save_reply(request["chat_id"], connection.account, question_id, request["shown_text"], reply_text, report)
    return reply_text
