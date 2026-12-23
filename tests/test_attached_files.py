import asyncio

import pytest
from fastapi.testclient import TestClient

from app import settings
from app.attached_files import read_attached_sources, read_file_ids
from app.knowledge_collections import add_collection
from app.knowledge_files import add_file
from app.knowledge_search import find_sources
from app.main import app
from app.source_budget import TOKEN_BUDGET, count_tokens
from tests.chat_reader import read_reply

LEASE = "يلتزم المستأجر بالسداد كل شهر"


@pytest.fixture(autouse=True)
def no_embedder(monkeypatch):
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")


def save_file(text, name="عقد.txt", account=""):
    collection_id = add_collection(settings.KNOWLEDGE_FILE, account, "ملفات")["id"]
    upload = {"name": name, "text": text, "size": len(text)}
    return add_file(settings.KNOWLEDGE_FILE, account, collection_id, upload)[0]["id"]


def read_sources(account, file_ids):
    return asyncio.run(read_attached_sources(account, file_ids))


def test_only_real_file_numbers_are_kept():
    assert read_file_ids({"files": [3, 3, "4", True, -1, 2**70, 5]}) == [3, 5]
    assert read_file_ids({"files": "3"}) == []


def test_the_attached_file_reaches_the_model(fake_goose):
    file_id = save_file(LEASE)
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        socket.send_json({"text": "summarize then show account", "modelId": "openai/model-a", "files": [file_id]})
        reply, _, events = read_reply(socket)
    assert events[1]["items"][0]["title"] == "عقد.txt"
    assert LEASE in reply


def test_the_attached_file_reaches_a_team(fake_goose):
    file_id = save_file(LEASE)
    names = ["first-agent", "second-agent"]
    with TestClient(app).websocket_connect("/ws/chat") as socket:
        message = {"text": "summarize it", "modelId": "openai/model-a", "files": [file_id], "agents": names}
        socket.send_json(message)
        reply, _, events = read_reply(socket)
    assert "sources" in [event["type"] for event in events]
    assert LEASE in reply


def test_another_account_cannot_attach_my_file():
    file_id = save_file(LEASE, account="ali")
    assert read_sources("sara", [file_id]) == []
    assert read_sources("ali", [file_id])[0]["text"] == LEASE


def test_two_long_files_share_the_budget():
    long_text = "\n".join(f"line {number} of a long file" for number in range(1000))
    ids = [save_file(long_text, "one.txt"), save_file(long_text, "two.txt")]
    sources = read_sources("", ids)
    assert {source["title"] for source in sources} == {"one.txt (أوله بس)", "two.txt (أوله بس)"}
    assert sum(count_tokens(source["text"]) for source in sources) <= TOKEN_BUDGET


def test_the_matching_part_of_a_long_file_comes_after_its_start():
    filler = "\n".join(f"line {number} of a long file" for number in range(600))
    file_id = save_file(f"{filler}\n\nthe deposit is 900 riyal")
    attached = read_sources("", [file_id])
    sources = asyncio.run(find_sources("", "deposit", 0, attached))
    assert not any("deposit" in source["text"] for source in attached)
    assert "deposit" in sources[len(attached)]["text"]
