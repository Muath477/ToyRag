import re
import sys
import zipfile
from io import BytesIO

from app.file_read_error import FileReadError
from app.limited_command import read_file_with_command

WORD_COMMAND = [sys.executable, "-P", "-m", "docx2txt.docx2txt"]
UNPACKED_LIMIT = 25 * 1024 * 1024
READ_PARTS = ("word/document.xml", "word/header", "word/footer")
OLD_WORD_START = b"\xd0\xcf\x11\xe0"
OLD_WORD_TEXT = "ملف Word عليه كلمة مرور أو صيغته قديمة. احفظه بصيغة docx بدون كلمة مرور وارفعه."
BROKEN_WORD_TEXT = "ملف Word خربان وما انفتح. احفظه من جديد بصيغة docx وارفعه."
LONG_WORD_TEXT = "نص ملف Word كبير مرة. قسّمه لملفات أصغر وارفعها."


def check_unpacked_size(word_bytes):
    try:
        with zipfile.ZipFile(BytesIO(word_bytes)) as word_file:
            parts = word_file.infolist()
    except (zipfile.BadZipFile, NotImplementedError, ValueError):
        raise FileReadError(BROKEN_WORD_TEXT)
    if len({part.filename for part in parts}) != len(parts):
        raise FileReadError(BROKEN_WORD_TEXT)
    total_size = sum(part.file_size for part in parts if part.filename.startswith(READ_PARTS))
    if total_size > UNPACKED_LIMIT:
        raise FileReadError(LONG_WORD_TEXT)


def read_word(word_bytes):
    if word_bytes.startswith(OLD_WORD_START):
        raise FileReadError(OLD_WORD_TEXT)
    check_unpacked_size(word_bytes)
    text, finished = read_file_with_command(WORD_COMMAND, [], word_bytes)
    if not finished:
        raise FileReadError(BROKEN_WORD_TEXT)
    return re.sub(r"\n{3,}", "\n\n", text)
