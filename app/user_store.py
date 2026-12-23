import os
import secrets
import sqlite3
import time
from contextlib import closing

from app.password_hash import hash_password, password_matches

SESSION_SECONDS = 30 * 86400
EMAIL_TAKEN_TEXT = "هذا البريد مسجّل من قبل"


class UserError(Exception):
    pass


def open_users(users_file):
    folder = os.path.dirname(users_file)
    if folder:
        os.makedirs(folder, exist_ok=True)
    connection = sqlite3.connect(users_file)
    connection.row_factory = sqlite3.Row
    connection.execute(
        "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT,"
        " email TEXT UNIQUE, password_hash TEXT, created_at REAL)"
    )
    connection.execute(
        "CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER, expires_at REAL)"
    )
    return connection


def public_user(row):
    return {"id": row["id"], "name": row["name"] or row["email"].split("@")[0], "email": row["email"]}


def find_user_row(connection, email):
    return connection.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()


def insert_user(connection, user_values):
    try:
        connection.execute(
            "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)", user_values
        )
    except sqlite3.IntegrityError as problem:
        raise UserError(EMAIL_TAKEN_TEXT) from problem


def add_user(users_file, name, email, password):
    with closing(open_users(users_file)) as connection, connection:
        if find_user_row(connection, email):
            raise UserError(EMAIL_TAKEN_TEXT)
        password_hash = hash_password(password) if password else ""
        insert_user(connection, (name, email, password_hash, time.time()))
        return public_user(find_user_row(connection, email))


def check_login(users_file, email, password):
    with closing(open_users(users_file)) as connection:
        row = find_user_row(connection, email)
    if row is None or not password_matches(password, row["password_hash"]):
        raise UserError("البريد أو كلمة المرور غلط")
    return public_user(row)


def find_or_add_google_user(users_file, name, email):
    with closing(open_users(users_file)) as connection:
        row = find_user_row(connection, email)
    if row is None:
        return add_user(users_file, name, email, "")
    if row["password_hash"]:
        raise UserError("google_password_account")
    return public_user(row)


def start_session(users_file, user_id):
    token = secrets.token_urlsafe(32)
    with closing(open_users(users_file)) as connection, connection:
        connection.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
            (token, user_id, time.time() + SESSION_SECONDS),
        )
    return token


def find_session_user(users_file, token):
    if not token:
        return None
    with closing(open_users(users_file)) as connection:
        row = connection.execute(
            "SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id"
            " WHERE sessions.token = ? AND sessions.expires_at > ?",
            (token, time.time()),
        ).fetchone()
    return public_user(row) if row else None


def end_session(users_file, token):
    with closing(open_users(users_file)) as connection, connection:
        connection.execute("DELETE FROM sessions WHERE token = ?", (token,))


def first_user_email(users_file):
    with closing(open_users(users_file)) as connection:
        row = connection.execute("SELECT email FROM users ORDER BY id LIMIT 1").fetchone()
    return row["email"] if row else ""
