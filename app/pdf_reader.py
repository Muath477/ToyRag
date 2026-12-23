import re
import unicodedata

from app.file_read_error import FileReadError
from app.limited_command import read_file_with_command

PDF_COMMAND = ["pdftotext", "-enc", "UTF-8"]
DIRECTION_MARKS = re.compile("[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]+")
SWAPPED_ALEF = re.compile("ا([أإآ])ل")
MISSING_TOOL_TEXT = "قراءة PDF تحتاج أداة pdftotext، وهي جاهزة مع نسخة Docker."
LOCKED_PDF_TEXT = "ملف PDF عليه كلمة مرور. شيلها وارفعه مرة ثانية."
BROKEN_PDF_TEXT = "ملف PDF خربان وما انفتح. احفظه من جديد وارفعه."
SCANNED_PDF_TEXT = "ما لقيت نص في ملف PDF. غالباً هو صور ممسوحة، وأنا أقرأ النص بس."


def fix_swapped_letters(text):
    if not SWAPPED_ALEF.search(text):
        return text
    text = SWAPPED_ALEF.sub(r"ال\1", text)
    text = text.replace("اال", "الا")
    text = re.sub(r"\b(و?)ال\b", r"\1لا", text)
    return re.sub(r"الل\b", "لال", text)


def clean_pdf_text(text):
    text = unicodedata.normalize("NFKC", text.replace("\f", "\n\n"))
    text = re.sub(r" {2,}", " ", DIRECTION_MARKS.sub(" ", text))
    text = re.sub(r" +([.،,:؛؟!])", r"\1", text)
    text = re.sub(r"(?m)^ +| +$", "", text)
    return fix_swapped_letters(text)


def read_pdf(pdf_bytes):
    try:
        text, finished = read_file_with_command(PDF_COMMAND, ["-"], pdf_bytes)
    except FileNotFoundError:
        raise FileReadError(MISSING_TOOL_TEXT)
    if not finished:
        raise FileReadError(LOCKED_PDF_TEXT if b"/Encrypt" in pdf_bytes else BROKEN_PDF_TEXT)
    text = clean_pdf_text(text)
    if not text.strip():
        raise FileReadError(SCANNED_PDF_TEXT)
    return text
