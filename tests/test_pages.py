import re

import pytest
from fastapi.testclient import TestClient

from app.main import app

PAGES = ["/", "/plugins", "/mcp", "/agents", "/workflows"]
FAVICON_LINK = '<link rel="icon" href="/static/brand/favicon.svg"'


def load_page(page):
    response = TestClient(app).get(page)
    assert response.status_code == 200
    return response.text


def static_paths(html):
    return set(re.findall(r'(?:href|src)="(/static/[^"]+)"', html))


@pytest.mark.parametrize("page", PAGES)
def test_page_is_arabic_and_right_to_left(page):
    html = load_page(page)
    assert re.search(r'<html[^>]*lang="ar"', html)
    assert re.search(r'<html[^>]*dir="rtl"', html)


@pytest.mark.parametrize("page", PAGES)
def test_page_has_exactly_one_main_heading(page):
    html = load_page(page)
    assert len(re.findall(r"<h1[\s>]", html)) == 1


@pytest.mark.parametrize("page", PAGES)
def test_page_links_the_favicon(page):
    assert FAVICON_LINK in load_page(page)


@pytest.mark.parametrize("page", PAGES)
def test_page_logo_has_alt_text_attribute(page):
    html = load_page(page)
    logo = re.search(r"<img[^>]*toyrag-mark\.svg[^>]*>", html)
    assert logo is not None
    assert re.search(r"\salt=", logo.group(0))


@pytest.mark.parametrize("page", PAGES)
def test_every_static_file_in_page_exists(page):
    client = TestClient(app)
    paths = static_paths(load_page(page))
    assert paths
    missing = [path for path in sorted(paths) if client.get(path).status_code != 200]
    assert missing == []
