import os
import sqlite3

import sqlite_vec

from app import settings
from app.arabic_text import NORMALIZER_VERSION

TABLES = [
    "CREATE TABLE IF NOT EXISTS sources (id INTEGER PRIMARY KEY, account TEXT NOT NULL,"
    " kind TEXT NOT NULL, ref TEXT NOT NULL, title TEXT, created_at REAL)",
    "CREATE INDEX IF NOT EXISTS sources_by_ref ON sources (account, kind, ref)",
    "CREATE TABLE IF NOT EXISTS chunks (id INTEGER PRIMARY KEY, source_id INTEGER NOT NULL,"
    " account TEXT NOT NULL, position INTEGER, text TEXT, search_text TEXT,"
    " embedded INTEGER NOT NULL DEFAULT 0)",
    "CREATE INDEX IF NOT EXISTS chunks_by_account ON chunks (account, source_id)",
    "CREATE INDEX IF NOT EXISTS chunks_waiting ON chunks (embedded)",
    "CREATE VIRTUAL TABLE IF NOT EXISTS chunk_words USING fts5(search_text,"
    " content = 'chunks', content_rowid = 'id', tokenize = 'unicode61 remove_diacritics 2')",
    "CREATE TRIGGER IF NOT EXISTS chunk_added AFTER INSERT ON chunks BEGIN"
    " INSERT INTO chunk_words (rowid, search_text) VALUES (new.id, new.search_text); END",
    "CREATE TRIGGER IF NOT EXISTS chunk_removed AFTER DELETE ON chunks BEGIN"
    " INSERT INTO chunk_words (chunk_words, rowid, search_text)"
    " VALUES ('delete', old.id, old.search_text);"
    " DELETE FROM chunk_vectors WHERE chunk_id = old.id; END",
    "CREATE TABLE IF NOT EXISTS index_meta (key TEXT PRIMARY KEY, value TEXT)",
    "CREATE TABLE IF NOT EXISTS collections (id INTEGER PRIMARY KEY, account TEXT NOT NULL,"
    " name TEXT NOT NULL, created_at REAL)",
    "CREATE TABLE IF NOT EXISTS files (id INTEGER PRIMARY KEY, account TEXT NOT NULL,"
    " collection_id INTEGER NOT NULL, name TEXT, hash TEXT, size INTEGER, created_at REAL)",
]


def vector_table_sql():
    return (
        "CREATE VIRTUAL TABLE IF NOT EXISTS chunk_vectors USING vec0(chunk_id INTEGER PRIMARY KEY,"
        f" embedding FLOAT[{settings.EMBED_DIMENSIONS}] distance_metric=cosine,"
        " account TEXT PARTITION KEY)"
    )


def index_settings():
    model = f"{settings.EMBED_MODEL}/{settings.EMBED_DIMENSIONS}"
    return {"embed_model": model, "normalizer": NORMALIZER_VERSION}


def reset_vectors_when_model_changes(connection):
    saved = dict(connection.execute("SELECT key, value FROM index_meta").fetchall())
    wanted = index_settings()
    if saved.get("embed_model") == wanted["embed_model"]:
        return
    connection.execute("DROP TABLE IF EXISTS chunk_vectors")
    connection.execute(vector_table_sql())
    connection.execute("UPDATE chunks SET embedded = 0")
    connection.executemany("INSERT OR REPLACE INTO index_meta VALUES (?, ?)", wanted.items())


def load_vector_extension(connection):
    if not hasattr(connection, "enable_load_extension"):
        raise sqlite3.NotSupportedError("this Python cannot load SQLite extensions")
    connection.enable_load_extension(True)
    sqlite_vec.load(connection)
    connection.enable_load_extension(False)


def open_knowledge(knowledge_file):
    folder = os.path.dirname(knowledge_file)
    if folder:
        os.makedirs(folder, exist_ok=True)
    connection = sqlite3.connect(knowledge_file)
    connection.row_factory = sqlite3.Row
    load_vector_extension(connection)
    connection.execute(vector_table_sql())
    for statement in TABLES:
        connection.execute(statement)
    reset_vectors_when_model_changes(connection)
    connection.commit()
    return connection
