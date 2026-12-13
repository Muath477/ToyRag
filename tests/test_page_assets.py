import pytest
from fastapi.testclient import TestClient

from app.main import app

PAGES = ["/", "/plugins", "/mcp", "/agents", "/workflows", "/settings", "/whatsapp"]
FONTS = [
    "lalezar-arabic",
    "lalezar-latin",
    "rubik-arabic",
    "rubik-latin",
    "plex-mono-500",
]


@pytest.mark.parametrize("page", PAGES)
def test_every_page_loads_fonts_and_theme(page):
    html = TestClient(app).get(page).text
    assert "/static/styles/fonts.css" in html
    assert "/static/theme.js" in html
    assert "/static/brand/favicon.svg" in html
    assert 'id="sidebar"' in html


@pytest.mark.parametrize("font", FONTS)
def test_fonts_are_served_from_the_app(font):
    response = TestClient(app).get(f"/static/fonts/{font}.woff2")
    assert response.status_code == 200
    assert response.content[:4] == b"wOF2"


def test_logo_and_favicon_are_served():
    client = TestClient(app)
    for name in ["favicon.svg", "toyrag-mark.svg"]:
        response = client.get(f"/static/brand/{name}")
        assert response.status_code == 200
        assert "<svg" in response.text
