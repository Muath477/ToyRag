import io
import sys
import zipfile
from pathlib import Path

import pytest

from app import limited_command, pdf_reader, word_reader
from app.file_readers import FileReadError, read_file_text

FILES = Path(__file__).parent / "files_to_read"
SENTENCE = "يلتزم الأستاذ محمد العتيبي بسداد المبلغ 4500 ريال يوم الخميس."
SWAPPED_LETTERS = "األستاذ في االسم خالل اإلجازة ال يلعب"


def read_sample(name):
    return read_file_text(name, (FILES / name).read_bytes())


def pack_word(parts):
    packed = io.BytesIO()
    with zipfile.ZipFile(packed, "w", zipfile.ZIP_DEFLATED) as word_file:
        for name, text in parts.items():
            word_file.writestr(name, text)
    return packed.getvalue()


@pytest.mark.parametrize("encoding", ["utf-8", "utf-8-sig", "utf-16", "cp1256"])
def test_arabic_text_is_read_in_every_windows_encoding(encoding):
    assert read_file_text("عقد.txt", SENTENCE.encode(encoding)) == SENTENCE


def test_a_picture_named_txt_is_refused():
    with pytest.raises(FileReadError, match="مو نص"):
        read_file_text("a.txt", b"\x89PNG\x00\x01")


def test_arabic_word_file_is_read():
    text = read_sample("lease.docx")
    assert SENTENCE in text
    assert text.index("الاسم") < text.index("قهوة") < text.index("18")


def test_arabic_pdf_file_is_read():
    text = read_sample("lease.pdf")
    assert SENTENCE in text
    assert "والإقامة في الفندق." in text


def test_swapped_lam_alef_is_fixed_only_when_the_file_has_it():
    fixed = pdf_reader.fix_swapped_letters(SWAPPED_LETTERS)
    assert fixed == "الأستاذ في الاسم خلال الإجازة لا يلعب"
    assert pdf_reader.fix_swapped_letters("مجلس ال سعود") == "مجلس ال سعود"


def test_locked_pdf_says_it_has_a_password():
    with pytest.raises(FileReadError, match="كلمة مرور"):
        read_sample("locked.pdf")


def test_missing_pdf_tool_is_explained(monkeypatch):
    monkeypatch.setattr(pdf_reader, "PDF_COMMAND", ["no-such-pdf-tool"])
    with pytest.raises(FileReadError, match="pdftotext"):
        read_sample("lease.pdf")


def test_a_reader_that_hangs_is_stopped(monkeypatch):
    monkeypatch.setattr(limited_command, "COMMAND_SECONDS", 0.3)
    monkeypatch.setattr(pdf_reader, "PDF_COMMAND", [sys.executable, "-c", "import time; time.sleep(60)"])
    with pytest.raises(FileReadError, match="ثقيل"):
        read_sample("lease.pdf")


def test_a_reader_that_writes_too_much_is_stopped(monkeypatch):
    monkeypatch.setattr(limited_command, "TEXT_LIMIT", 1000)
    monkeypatch.setattr(pdf_reader, "PDF_COMMAND", [sys.executable, "-c", "while True: print('x' * 99)"])
    with pytest.raises(FileReadError, match="أكبر"):
        read_sample("lease.pdf")


def test_a_word_file_that_unpacks_too_big_is_refused(monkeypatch):
    monkeypatch.setattr(word_reader, "UNPACKED_LIMIT", 1000)
    with pytest.raises(FileReadError, match="كبير"):
        read_file_text("a.docx", pack_word({"word/document.xml": "x" * 5000}))


@pytest.mark.parametrize("file_bytes", [b"broken", b"\xd0\xcf\x11\xe0old", pack_word({"other.xml": "x"})])
def test_a_broken_or_old_word_file_is_refused(file_bytes):
    with pytest.raises(FileReadError, match="docx"):
        read_file_text("a.docx", file_bytes)
