from fastapi.testclient import TestClient

from app.main import app


def test_page_asks_browser_to_recheck():
    response = TestClient(app).get("/")
    assert response.headers["cache-control"] == "no-cache"


def test_static_file_asks_browser_to_recheck():
    response = TestClient(app).get("/static/brand/favicon.svg")
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-cache"
