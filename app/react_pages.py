import os

from fastapi import APIRouter
from fastapi.responses import FileResponse, HTMLResponse

from app import settings

REACT_MISSING_TEXT = "واجهة React ما انبنت. شغّل npm run build داخل مجلد frontend."

react_router = APIRouter()


def react_page():
    index_file = os.path.join(settings.FRONTEND_FOLDER, "index.html")
    if not os.path.isfile(index_file):
        return HTMLResponse(REACT_MISSING_TEXT, status_code=503)
    return FileResponse(index_file)


@react_router.get("/app/{page_path:path}")
def react_app_page(page_path: str):
    return react_page()
