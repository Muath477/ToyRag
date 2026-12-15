import asyncio
import json
import threading
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from app import settings
from app.hermes_models import provider_base_url
from app.model_choices import models_from_ollama_tags
from app.ollama_long_context import long_context_name, make_long_context_model

create_requests = []


class CreateReply(BaseHTTPRequestHandler):
    def do_POST(self):
        create_requests.append(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"status":"success"}')

    def log_message(self, *args):
        pass


@contextmanager
def run_create_stub():
    server = ThreadingHTTPServer(("127.0.0.1", 0), CreateReply)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        server.server_close()


def test_api_addresses_for_hermes():
    assert provider_base_url("openai") == "https://api.openai.com/v1"
    assert provider_base_url("google") == "https://generativelanguage.googleapis.com/v1beta/openai"
    assert provider_base_url("groq") == "https://api.groq.com/openai/v1"
    assert provider_base_url("toyrag_qwen") == "https://dashscope-intl.aliyuncs.com/compatible-mode/v1"


def test_long_context_copy_names():
    assert long_context_name("qwen2.5:3b") == "qwen2.5:3b-hermes"
    assert long_context_name("llama3.2") == "llama3.2:latest-hermes"
    assert long_context_name("qwen2.5:3b-hermes") == "qwen2.5:3b-hermes"


def test_ollama_gets_a_64k_copy_request(monkeypatch):
    with run_create_stub() as ollama_url:
        monkeypatch.setattr(settings, "OLLAMA_URL", ollama_url)
        long_name = asyncio.run(make_long_context_model("qwen2.5:3b"))
    assert long_name == "qwen2.5:3b-hermes"
    assert create_requests[-1]["from"] == "qwen2.5:3b"
    assert create_requests[-1]["parameters"] == {"num_ctx": 65536}


def test_64k_copies_stay_out_of_the_model_menu():
    tags = {"models": [{"name": "qwen2.5:3b"}, {"name": "qwen2.5:3b-hermes"}]}
    assert [model["model"] for model in models_from_ollama_tags(tags)] == ["qwen2.5:3b"]
