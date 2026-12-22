import json
from contextlib import closing

from app.chat_history import open_history


def was_reported(history_file, account, name):
    with closing(open_history(history_file)) as connection:
        rows = connection.execute(
            "SELECT messages.file_report FROM messages JOIN chats ON chats.id = messages.chat_id"
            " WHERE chats.account = ? AND messages.file_report IS NOT NULL",
            (account,),
        ).fetchall()
    return any(name in json.loads(row["file_report"])["names"] for row in rows)
