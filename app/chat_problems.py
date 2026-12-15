import sqlite3

from app.goose_chat import GooseError

CHAT_PROBLEMS = (
    GooseError,
    OSError,
    ValueError,
    KeyError,
    TypeError,
    AttributeError,
    OverflowError,
    sqlite3.Error,
)
