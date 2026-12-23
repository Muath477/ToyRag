import codecs
import os

from app.file_read_error import FileReadError
from app.pdf_reader import read_pdf
from app.word_reader import read_word

TEXT_ENDINGS = {
    ".md", ".markdown", ".txt", ".csv", ".json", ".yaml", ".yml", ".html", ".css", ".sql", ".sh",
    ".py", ".js", ".ts", ".tsx", ".jsx", ".java", ".c", ".cpp", ".cs", ".go", ".rs", ".rb", ".php",
}
DOCUMENT_READERS = {".pdf": read_pdf, ".docx": read_word}
UTF16_STARTS = (codecs.BOM_UTF16_LE, codecs.BOM_UTF16_BE)
NOT_TEXT = "الملف هذا مو نص. ارفع ملف نص أو PDF أو Word."


def check_file_name(name):
    ending = os.path.splitext(name.lower())[1]
    if ending == ".doc":
        raise FileReadError("احفظ الملف بصيغة docx وارفعه.")
    if ending not in TEXT_ENDINGS and ending not in DOCUMENT_READERS:
        raise FileReadError("نوع الملف هذا ما أعرف أقراه. ارفع PDF أو Word أو نص أو كود.")
    return ending


def decode_text(file_bytes):
    if file_bytes.startswith(UTF16_STARTS):
        try:
            return file_bytes.decode("utf-16")
        except UnicodeDecodeError:
            raise FileReadError(NOT_TEXT)
    if b"\0" in file_bytes:
        raise FileReadError(NOT_TEXT)
    try:
        return file_bytes.decode("utf-8-sig")
    except UnicodeDecodeError:
        return file_bytes.decode("cp1256")


def read_file_text(name, file_bytes):
    ending = check_file_name(name)
    text = DOCUMENT_READERS.get(ending, decode_text)(file_bytes)
    if not text.strip():
        raise FileReadError("الملف فاضي.")
    return text
