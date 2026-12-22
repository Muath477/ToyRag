import asyncio
import os

from app import settings
from app.file_claim import claims_a_file
from app.file_paths import place_paths
from app.work_files import changed_files, read_work_files

SHOWN_LIMIT = 20
MOVED_TEXT = "ما أوصل للمسار {from} من هنا، فبيكون الملف باسم {to} داخل مجلد العمل: {folder}"
NOT_SAVED_TEXT = "الموديل قال إنه سوّى ملف، لكن ما انحفظ شي في مجلد العمل. أعد الطلب، أو جرّب موديل أقوى مع الأدوات."
LOCKED_TEXT = "مجلد العمل ما يقبل الكتابة، فما انحفظ شي. عدّل صلاحياته وأعد الطلب."


async def prepare_files(connection, request):
    request["text"], moved, request["paths_here"] = place_paths(request["text"])
    for move in moved:
        text = MOVED_TEXT.format(**move, folder=settings.HOST_FOLDER)
        await connection.send({"type": "notice", "text": text})
    request["files_before"] = await asyncio.to_thread(read_work_files)


def explain_missing_file(request, reply_text):
    if request.get("paths_here") or not claims_a_file(reply_text):
        return ""
    if not os.access(settings.WORK_FOLDER, os.W_OK):
        return LOCKED_TEXT
    return NOT_SAVED_TEXT


async def report_files(connection, request, reply_text):
    before = request.get("files_before")
    after = await asyncio.to_thread(read_work_files)
    if before is None or after is None:
        return None
    names = changed_files(before, after)
    warning = "" if names else explain_missing_file(request, reply_text)
    if not names and not warning:
        return None
    report = {
        "folder": settings.HOST_FOLDER, "names": names[:SHOWN_LIMIT],
        "more": max(len(names) - SHOWN_LIMIT, 0), "warning": warning,
    }
    await connection.send({"type": "files", "report": report})
    return report
