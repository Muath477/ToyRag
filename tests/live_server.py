import asyncio
import json
import threading
import time

import httpx
import pytest
import uvicorn
from websockets.sync.client import connect

from app.main import app


class LiveServer:
    def __init__(self, port):
        self.address = f"127.0.0.1:{port}"

    def open_socket(self):
        return connect(f"ws://{self.address}/ws/chat", proxy=None)

    def leave_open_card(self):
        with self.open_socket() as socket:
            socket.send(json.dumps({"text": "use a tool", "modelId": "openai/model-a"}))
            chat_id = json.loads(socket.recv())["chatId"]
            while json.loads(socket.recv())["type"] != "permission":
                pass
        return chat_id

    def read_running(self, chat_id):
        return httpx.get(f"http://{self.address}/api/chats/{chat_id}/running", trust_env=False).json()

    def wait_until_ended(self, chat_id):
        for _ in range(100):
            if not self.read_running(chat_id)["running"]:
                return
            time.sleep(0.05)
        raise AssertionError("the chat never stopped running")

    def answer(self, chat_id, request_id, option_id):
        with self.open_socket() as socket:
            answer = {"type": "permission_answer", "chatId": chat_id, "requestId": request_id, "optionId": option_id}
            socket.send(json.dumps(answer))
            self.wait_until_ended(chat_id)


@pytest.fixture
def live_server(fake_goose):
    server = uvicorn.Server(uvicorn.Config(app, port=0, log_level="error"))
    thread = threading.Thread(target=lambda: asyncio.run(server.serve()))
    thread.start()
    while not server.started:
        time.sleep(0.01)
    yield LiveServer(server.servers[0].sockets[0].getsockname()[1])
    server.should_exit = True
    thread.join()
