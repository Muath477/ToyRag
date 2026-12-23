from fastapi.testclient import TestClient

from app.main import app
from tests.chat_reader import read_reply


def test_chat_replies_with_chosen_model(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a"})
        reply, last_message, events = read_reply(socket)
    assert reply == "model-a: hello"
    assert last_message["type"] == "done"
    assert events[0]["type"] == "chat"


def test_switching_model_uses_new_model(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "one", "modelId": "openai/model-a"})
        _, _, events = read_reply(socket)
        chat_id = events[0]["chatId"]
        socket.send_json({"text": "two", "modelId": "openai/model-b", "chatId": chat_id})
        reply, _, _ = read_reply(socket)
    assert reply.startswith("model-b: ")
    assert "User: one" in reply and "Assistant: model-a: one" in reply
    assert reply.endswith("two")


def test_unknown_model_gives_error(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/missing"})
        _, message, _ = read_reply(socket)
    assert message == {"type": "error", "text": "الموديل اللي اخترته مو موجود. اختر موديل ثاني من تحت الصندوق."}


def test_skill_instructions_reach_goose(fake_goose):
    skill_folder = fake_goose / "poster"
    skill_folder.mkdir()
    (skill_folder / "SKILL.md").write_text("---\nname: poster\ndescription: d\n---\nBig headline", encoding="utf-8")
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a", "skill": "poster"})
        reply, _, _ = read_reply(socket)
    assert "Big headline" in reply
    assert reply.endswith("hello")


def test_models_and_skills_routes(fake_goose):
    client = TestClient(app)
    assert [model["id"] for model in client.get("/api/models").json()] == ["openai/model-a", "openai/model-b"]
    assert client.get("/api/skills").json() == []


def test_missing_goose_gives_error(fake_goose, monkeypatch):
    from app import settings

    monkeypatch.setattr(settings, "GOOSE_COMMAND", "toyrag-missing-goose")
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a"})
        _, message, _ = read_reply(socket)
    assert message["type"] == "error"


def test_uploaded_plugin_skill_shows_in_skills(fake_goose):
    from tests.test_plugin_library import make_zip

    zip_bytes = make_zip({"skills/poster/SKILL.md": "---\nname: poster\ndescription: Make posters\n---\nBig"})
    client = TestClient(app)
    upload = client.post("/api/plugins", files={"plugin_file": ("poster-kit.zip", zip_bytes, "application/zip")})
    assert upload.json() == {"name": "poster-kit"}
    assert client.get("/api/skills").json() == [{"name": "poster-kit:poster", "description": "Make posters"}]
    details = client.get("/api/plugins/poster-kit").json()
    assert details["files"] == ["skills/poster/SKILL.md"]
    assert details["looseSkills"][0]["name"] == "poster"


def test_bad_upload_gives_clear_error(fake_goose):
    client = TestClient(app)
    upload = client.post("/api/plugins", files={"plugin_file": ("bad.zip", b"nope", "application/zip")})
    assert upload.status_code == 400
    assert upload.json()["detail"] == "هذا مو ملف zip. اضغط مجلد البلوقن بصيغة zip وارفعه."


def test_message_that_is_not_json_gives_error(fake_goose):
    client = TestClient(app)
    with client.websocket_connect("/ws/chat") as websocket:
        websocket.send_text("hello")
        message = websocket.receive_json()
    assert message == {"type": "error", "text": "ما قدرت أقرأ رسالتك. حدّث الصفحة وأرسلها مرة ثانية."}


def test_goose_that_quits_early_gives_error(fake_goose, monkeypatch):
    import sys

    from app import settings

    monkeypatch.setattr(settings, "GOOSE_COMMAND", f"{sys.executable} -c pass")
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a"})
        _, message, _ = read_reply(socket)
    assert message == {"type": "error", "text": "goose ما قدر يبدأ المحادثة. افتح الإعدادات وتأكد إن الموديل جاهز."}
