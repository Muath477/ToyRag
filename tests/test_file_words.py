import pytest

from app import settings
from app.file_claim import claims_a_file
from app.file_paths import place_paths


@pytest.mark.parametrize("text", [
    "قارن /Users/s/one/index.js مع /Users/s/two/index.js",
    r"وش وظيفة C:\Windows\System32\drivers\etc\hosts ؟",
    "صلح الخطأ واكتب الحل " + " ".join(f"/home/nobody/a{n}/b.py" for n in range(30)),
])
def test_paths_stay_when_nothing_is_being_saved(text):
    assert place_paths(text)[:2] == (text, [])


def test_a_windows_path_with_a_space_is_read_whole():
    text, moved, _ = place_paths(r"احفظ في C:\Users\sara\My Project\main.py")
    assert text == "احفظ في main.py" and len(moved) == 1


def test_a_path_under_the_shared_folder_keeps_its_inner_part(monkeypatch):
    monkeypatch.setattr(settings, "HOST_FOLDER", r"C:\Users\sara\projects")
    text, moved, _ = place_paths(r'احفظ في "c:\users\sara\Projects\my app\main.py" الحين')
    assert text == 'احفظ في "my app/main.py" الحين'
    assert moved == []


def test_a_path_on_this_machine_and_links_stay_as_they_are(tmp_path):
    text = f"اقرأ {tmp_path}/a.txt وافتح http://site.com/home/x"
    assert place_paths(text)[0] == text


@pytest.mark.parametrize("text", [
    "تم إنشاء الملف بنجاح", "أنشأتُ لك ملف main.py", "سوّيت الملف", "الملف hello.py تم حفظه في المجلد",
    "I created the file for you", "The file has been saved",
])
def test_file_claims_are_noticed(text):
    assert claims_a_file(text)


@pytest.mark.parametrize("text", [
    "ما سويت الملف للحين", "لإنشاء ملف جديد استخدم open", "I have not created the file", "الملف مفيد للترتيب",
    "لم يتم حفظ الملف", "No file was created", "I have not yet saved the file",
    "كتبت لك ملخص الملف المرفق", "كتبت لك شرح main.py",
])
def test_other_talk_about_files_is_not_a_claim(text):
    assert not claims_a_file(text)
