import hashlib
import json
import math
import re
import threading
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from app.arabic_text import normalize_text
from app.embedder import QUERY_INSTRUCTION

DIMENSIONS = 64


def word_vector(text):
    vector = [0.0] * DIMENSIONS
    for word in re.findall(r"\w{2,}", normalize_text(text.replace(QUERY_INSTRUCTION, ""))):
        vector[int(hashlib.md5(word.encode()).hexdigest(), 16) % DIMENSIONS] += 1.0
    size = math.sqrt(sum(value * value for value in vector)) or 1.0
    return [value / size for value in vector]


class EmbedReply(BaseHTTPRequestHandler):
    seen_bodies = []

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        EmbedReply.seen_bodies.append(body)
        reply = {"embeddings": [word_vector(text) for text in body["input"]]}
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps(reply).encode())

    def log_message(self, *args):
        pass


@contextmanager
def run_embed_stub():
    EmbedReply.seen_bodies = []
    server = ThreadingHTTPServer(("127.0.0.1", 0), EmbedReply)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield EmbedReply.seen_bodies, f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        server.server_close()
