import os
import sqlite3


def add_column(connection, table, column, column_type):
    columns = [row["name"] for row in connection.execute(f"PRAGMA table_info({table})")]
    if column not in columns:
        connection.execute(f"ALTER TABLE {table} ADD COLUMN {column} {column_type}")


def prepare_tables(connection):
    connection.execute(
        "CREATE TABLE IF NOT EXISTS chats (id INTEGER PRIMARY KEY, title TEXT, created_at REAL)"
    )
    add_column(connection, "chats", "account", "TEXT NOT NULL DEFAULT ''")
    connection.execute(
        "CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, chat_id INTEGER,"
        " role TEXT, text TEXT, created_at REAL)"
    )
    add_column(connection, "messages", "file_report", "TEXT")
    add_column(connection, "messages", "files", "TEXT")
    connection.execute(
        "CREATE INDEX IF NOT EXISTS messages_by_chat ON messages (chat_id, created_at)"
    )


def open_history(history_file):
    folder = os.path.dirname(history_file)
    if folder:
        os.makedirs(folder, exist_ok=True)
    connection = sqlite3.connect(history_file)
    connection.row_factory = sqlite3.Row
    prepare_tables(connection)
    return connection
