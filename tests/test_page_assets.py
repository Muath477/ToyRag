from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app

FONTS = [
    "plex-sans-arabic-400",
    "plex-sans-arabic-500",
    "plex-sans-arabic-600",
    "plex-sans-latin-400",
    "plex-sans-latin-500",
    "plex-sans-latin-600",
    "plex-mono-500",
]


def test_page_loads_fonts_and_theme():
    html = Path("frontend/index.html").read_text(encoding="utf-8")
    assert "/static/styles/fonts.css" in html
    assert "/static/theme.js" in html
    assert "/static/brand/favicon.svg" in html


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
