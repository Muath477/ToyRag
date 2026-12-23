import sqlite3

from fastapi.testclient import TestClient

from app import settings
from app.chat_history import create_chat, list_chats, save_message
from app.main import app
from tests.test_chat_owner import signed_in_client


def make_chat(title):
    return create_chat(settings.HISTORY_FILE, "", title)["id"]


def rename(chat_id, title):
    return TestClient(app).patch(f"/api/chats/{chat_id}", json={"title": title})


def test_chat_with_the_newest_message_comes_first():
    first, second = make_chat("الأولى"), make_chat("الثانية")
    assert [chat["id"] for chat in list_chats(settings.HISTORY_FILE, "")] == [second, first]
    save_message(settings.HISTORY_FILE, first, "user", "رجعت لها")
    chats = TestClient(app).get("/api/chats").json()
    assert [chat["id"] for chat in chats] == [first, second]
    assert isinstance(chats[0]["updatedAt"], int) and chats[0]["updatedAt"] > 1_700_000_000


def test_old_database_still_opens_and_is_sorted_by_activity():
    with sqlite3.connect(settings.HISTORY_FILE) as connection:
        connection.execute("CREATE TABLE chats (id INTEGER PRIMARY KEY, title TEXT, created_at REAL)")
        connection.execute(
            "CREATE TABLE messages (id INTEGER PRIMARY KEY, chat_id INTEGER, role TEXT, text TEXT, created_at REAL)"
        )
        connection.execute("INSERT INTO chats VALUES (1, 'active', 10), (2, 'quiet', 20), (3, 'no time', NULL)")
        connection.execute("INSERT INTO messages VALUES (1, 1, 'user', 'hi', 30.7)")
    assert list_chats(settings.HISTORY_FILE, "") == [
        {"id": 1, "title": "active", "updatedAt": 30},
        {"id": 2, "title": "quiet", "updatedAt": 20},
        {"id": 3, "title": "no time", "updatedAt": 0},
    ]


def test_messages_are_found_through_an_index():
    make_chat("chat")
    with sqlite3.connect(settings.HISTORY_FILE) as connection:
        plan = connection.execute("EXPLAIN QUERY PLAN SELECT text FROM messages WHERE chat_id = 1").fetchall()
    assert "USING INDEX messages_by_chat" in str(plan)


def test_chat_is_renamed_without_moving():
    first, second = make_chat("قديم"), make_chat("ثاني")
    assert rename(first, "  رحلة\n جدة ").json() == {"id": first, "title": "رحلة جدة"}
    titles = [chat["title"] for chat in list_chats(settings.HISTORY_FILE, "")]
    assert titles == ["ثاني", "رحلة جدة"]


def test_bad_titles_are_refused_in_arabic():
    chat_id = make_chat("قديم")
    assert rename(chat_id, " \n ").json() == {"detail": "اكتب عنوان للمحادثة."}
    assert rename(chat_id, " ").status_code == 400
    assert rename(chat_id, "ع" * 80).status_code == 200
    assert rename(chat_id, "ع" * 81).json() == {"detail": "العنوان طويل. الحد 80 حرف."}


def test_half_emoji_in_a_title_is_dropped():
    chat_id = make_chat("قديم")
    body = '{"title": "رحلة \\ud83d"}'.encode("utf-8")
    answer = TestClient(app).patch(f"/api/chats/{chat_id}", content=body, headers={"Content-Type": "application/json"})
    assert answer.json()["title"] == "رحلة"


def test_missing_or_huge_chat_id_is_not_found():
    client = TestClient(app)
    for chat_id in (99, 2**70, -(2**70)):
        assert rename(chat_id, "عنوان").status_code == 404
        assert client.get(f"/api/chats/{chat_id}/messages").status_code == 404
        assert client.delete(f"/api/chats/{chat_id}").status_code == 404


def test_other_account_cannot_rename_my_chat(monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    ali = signed_in_client({"name": "Ali", "email": "ali@example.com", "password": "secret-123"})
    sara = signed_in_client({"name": "Sara", "email": "sara@example.com", "password": "secret-456"})
    chat = create_chat(settings.HISTORY_FILE, "ali@example.com", "خطة علي")
    assert sara.patch(f"/api/chats/{chat['id']}", json={"title": "x"}).status_code == 404
    assert ali.patch(f"/api/chats/{chat['id']}", json={"title": "خطة"}).json()["title"] == "خطة"
