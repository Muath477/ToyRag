import os

TEXT_ENDINGS = {
    ".md", ".markdown", ".txt", ".csv", ".json", ".yaml", ".yml", ".html", ".css", ".sql", ".sh",
    ".py", ".js", ".ts", ".tsx", ".jsx", ".java", ".c", ".cpp", ".cs", ".go", ".rs", ".rb", ".php",
}
LATER_ENDINGS = {".pdf", ".docx", ".doc"}


class FileReadError(Exception):
    pass


def check_file_name(name):
    ending = os.path.splitext(name.lower())[1]
    if ending in LATER_ENDINGS:
        raise FileReadError("ملفات PDF و Word ما أقدر أقراها للحين. ارفعها كنص أو Markdown.")
    if ending not in TEXT_ENDINGS:
        raise FileReadError("نوع الملف هذا ما أعرف أقراه. ارفع نص أو Markdown أو كود.")


def read_file_text(name, data):
    check_file_name(name)
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise FileReadError("الملف مو مكتوب بترميز UTF-8.")
    if not text.strip():
        raise FileReadError("الملف فاضي.")
    return text
