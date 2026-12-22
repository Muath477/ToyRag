import os

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse

from app import settings
from app.memory_routes import find_account
from app.reported_files import was_reported
from app.work_files import find_work_file

work_file_router = APIRouter()


@work_file_router.get("/api/work-files")
def download_work_file(name: str, request: Request):
    is_mine = was_reported(settings.HISTORY_FILE, find_account(request.cookies), name)
    file_path = find_work_file(name) if is_mine else None
    if file_path is None:
        raise HTTPException(status_code=404, detail="الملف غير موجود في مجلد العمل")
    return FileResponse(file_path, filename=os.path.basename(file_path), media_type="application/octet-stream")
