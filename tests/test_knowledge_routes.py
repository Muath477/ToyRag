import pytest
from fastapi.testclient import TestClient

from app import settings
from app.main import app

ALI = {"name": "Ali", "email": "ali@example.com", "password": "secret-123"}
SARA = {"name": "Sara", "email": "sara@example.com", "password": "secret-456"}
NOTES = ("notes.md", "# الرحلة\n\nموعد الرحلة إلى أبها يوم الخميس الساعة 6 الصبح.".encode())


def signed_in_client(account):
    client = TestClient(app)
    client.post("/api/auth/register", json=account)
    return client


@pytest.fixture
def two_users(monkeypatch):
    monkeypatch.setattr(settings, "LOGIN_ON", True)
    return signed_in_client(ALI), signed_in_client(SARA)


def make_collection(client, name="رحلات"):
    return client.post("/api/collections", json={"name": name}).json()["id"]


def test_upload_lists_the_file_and_search_finds_it(two_users):
    ali, _ = two_users
    collection_id = make_collection(ali)
    answer = ali.post(f"/api/collections/{collection_id}/files", files={"file": NOTES})
    assert answer.status_code == 202
    assert [file["name"] for file in ali.get(f"/api/collections/{collection_id}/files").json()] == ["notes.md"]
    assert ali.get("/api/collections").json()[0]["fileCount"] == 1
    found = ali.get("/api/knowledge/search", params={"q": "موعد الرحلة"}).json()
    assert found[0]["title"] == "notes.md"


def test_same_file_twice_returns_the_first_one(two_users):
    ali, _ = two_users
    collection_id = make_collection(ali)
    first = ali.post(f"/api/collections/{collection_id}/files", files={"file": NOTES})
    second = ali.post(f"/api/collections/{collection_id}/files", files={"file": NOTES})
    assert second.status_code == 200
    assert second.json()["id"] == first.json()["id"]


def test_other_user_cannot_see_use_or_delete_my_collection(two_users):
    ali, sara = two_users
    collection_id = make_collection(ali)
    file_id = ali.post(f"/api/collections/{collection_id}/files", files={"file": NOTES}).json()["id"]
    assert sara.get("/api/collections").json() == []
    assert sara.get(f"/api/collections/{collection_id}/files").status_code == 404
    assert sara.post(f"/api/collections/{collection_id}/files", files={"file": NOTES}).status_code == 404
    assert sara.delete(f"/api/files/{file_id}").status_code == 404
    assert sara.delete(f"/api/collections/{collection_id}").status_code == 404
    assert sara.get("/api/knowledge/search", params={"q": "موعد الرحلة"}).json() == []


def test_deleting_a_collection_removes_its_files_from_search(two_users):
    ali, _ = two_users
    collection_id = make_collection(ali)
    ali.post(f"/api/collections/{collection_id}/files", files={"file": NOTES})
    assert ali.delete(f"/api/collections/{collection_id}").status_code == 200
    assert ali.get("/api/knowledge/search", params={"q": "موعد الرحلة"}).json() == []


@pytest.mark.parametrize("name, data", [("book.pdf", b"%PDF-1.7"), ("old.doc", b"x"), ("photo.png", b"x"), ("empty.txt", b"  ")])
def test_unreadable_files_are_refused_with_a_reason(two_users, name, data):
    ali, _ = two_users
    collection_id = make_collection(ali)
    answer = ali.post(f"/api/collections/{collection_id}/files", files={"file": (name, data)})
    assert answer.status_code == 400
    assert answer.json()["detail"]


def test_a_chat_file_lands_in_its_own_collection_and_is_searchable(two_users):
    ali, sara = two_users
    answer = ali.post("/api/chat-files", files={"file": NOTES})
    assert answer.status_code == 202
    collections = ali.get("/api/collections").json()
    assert [collection["name"] for collection in collections] == ["ملفات المحادثة"]
    assert collections[0]["fileCount"] == 1
    assert ali.get("/api/knowledge/search", params={"q": "موعد الرحلة"}).json()[0]["title"] == "notes.md"
    assert sara.get("/api/collections").json() == []


def test_a_second_chat_file_reuses_the_same_collection(two_users):
    ali, _ = two_users
    ali.post("/api/chat-files", files={"file": NOTES})
    ali.post("/api/chat-files", files={"file": ("other.md", b"# plan\nmeet at six", "text/markdown")})
    collections = ali.get("/api/collections").json()
    assert len(collections) == 1
    assert collections[0]["fileCount"] == 2
