import threading
import time
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def make_tags_reply(reply_body, wait_seconds):
    class TagsReply(BaseHTTPRequestHandler):
        def do_GET(self):
            time.sleep(wait_seconds)
            self.send_response(200)
            self.end_headers()
            self.wfile.write(reply_body)

        def log_message(self, *args):
            pass

    return TagsReply


@contextmanager
def run_ollama_stub(reply_body, wait_seconds):
    server = ThreadingHTTPServer(("127.0.0.1", 0), make_tags_reply(reply_body, wait_seconds))
    server.daemon_threads = True
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        server.server_close()
