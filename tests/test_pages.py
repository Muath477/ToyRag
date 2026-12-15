import re
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app

PAGE_FILE = Path("frontend/index.html")
FAVICON_LINK = '<link rel="icon" href="/static/brand/favicon.svg"'


def page_html():
    return PAGE_FILE.read_text(encoding="utf-8")


def static_paths(html):
    return set(re.findall(r'(?:href|src)="(/static/[^"]+)"', html))


def test_page_is_arabic_and_right_to_left():
    html = page_html()
    assert re.search(r'<html[^>]*lang="ar"', html)
    assert re.search(r'<html[^>]*dir="rtl"', html)


def test_page_links_the_favicon():
    assert FAVICON_LINK in page_html()


def test_every_static_file_in_page_exists():
    client = TestClient(app)
    paths = static_paths(page_html())
    assert paths
    missing = [path for path in sorted(paths) if client.get(path).status_code != 200]
    assert missing == []


def test_old_page_files_are_gone():
    assert not Path("web/chat.html").exists()
    assert list(Path("web").glob("*.html")) == []
