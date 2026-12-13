import pytest
from fastapi.testclient import TestClient

from app.main import app

PAGES = ["/", "/plugins", "/mcp", "/agents", "/workflows"]
FONTS = [
    "baloo-bhaijaan-2",
    "plex-arabic-400",
    "plex-arabic-600",
    "plex-arabic-700",
    "plex-mono-400",
]


@pytest.mark.parametrize("page", PAGES)
def test_every_page_loads_fonts_and_theme(page):
    html = TestClient(app).get(page).text
    assert "/static/styles/fonts.css" in html
    assert "/static/theme.js" in html


@pytest.mark.parametrize("font", FONTS)
def test_fonts_are_served_from_the_app(font):
    response = TestClient(app).get(f"/static/fonts/{font}.woff2")
    assert response.status_code == 200
    assert response.content[:4] == b"wOF2"
