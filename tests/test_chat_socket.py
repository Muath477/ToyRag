from fastapi.testclient import TestClient

from app.main import app


def read_reply(socket):
    reply = ""
    while True:
        message = socket.receive_json()
        if message["type"] != "text":
            return reply, message
        reply += message["text"]


def test_chat_replies_with_chosen_model(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a"})
        reply, last_message = read_reply(socket)
    assert reply == "model-a: hello"
    assert last_message["type"] == "done"


def test_switching_model_uses_new_model(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "one", "modelId": "openai/model-a"})
        read_reply(socket)
        socket.send_json({"text": "two", "modelId": "openai/model-b"})
        reply, _ = read_reply(socket)
    assert reply == "model-b: two"


def test_unknown_model_gives_error(fake_goose):
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/missing"})
        message = socket.receive_json()
    assert message == {"type": "error", "text": "model not found"}


def test_skill_instructions_reach_goose(fake_goose):
    skill_folder = fake_goose / "poster"
    skill_folder.mkdir()
    (skill_folder / "SKILL.md").write_text("---\nname: poster\ndescription: d\n---\nBig headline", encoding="utf-8")
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a", "skill": "poster"})
        reply, _ = read_reply(socket)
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
        message = socket.receive_json()
    assert message["type"] == "error"


def test_uploaded_plugin_skill_shows_in_skills(fake_goose):
    from tests.test_plugin_library import make_zip

    zip_bytes = make_zip({"skills/poster/SKILL.md": "---\nname: poster\ndescription: Make posters\n---\nBig"})
    client = TestClient(app)
    upload = client.post("/api/plugins", files={"plugin_file": ("poster-kit.zip", zip_bytes, "application/zip")})
    assert upload.json() == {"name": "poster-kit"}
    assert client.get("/api/skills").json() == [{"name": "poster-kit:poster", "description": "Make posters"}]
    assert client.get("/api/plugins/poster-kit/files").json() == ["skills/poster/SKILL.md"]


def test_bad_upload_gives_clear_error(fake_goose):
    client = TestClient(app)
    upload = client.post("/api/plugins", files={"plugin_file": ("bad.zip", b"nope", "application/zip")})
    assert upload.status_code == 400
    assert upload.json()["detail"] == "file is not a zip"


def test_message_that_is_not_json_gives_error(fake_goose):
    client = TestClient(app)
    with client.websocket_connect("/ws/chat") as websocket:
        websocket.send_text("hello")
        assert websocket.receive_json() == {"type": "error", "text": "message must be a JSON object"}


def test_goose_that_quits_early_gives_error(fake_goose, monkeypatch):
    import sys

    from app import settings

    monkeypatch.setattr(settings, "GOOSE_COMMAND", f"{sys.executable} -c pass")
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "hello", "modelId": "openai/model-a"})
        message = socket.receive_json()
    assert message == {"type": "error", "text": "goose could not start a chat session"}
