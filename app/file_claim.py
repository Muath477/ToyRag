import re

from app.arabic_text import normalize_text

MADE_WORDS = (
    r"انشات|سويت|حفظت|اضفت|كتبت|تم انشاء|تم حفظ|تم كتابه|تم اضافه|"
    r"\bcreated|\bsaved|\bwrote|\bgenerated"
)
FILE_WORDS = r"ملف|\bfile\b|\b[\w-]+\.(?:py|js|ts|tsx|html|css|json|md|txt|csv|java|c|cpp|sql|sh)\b"
READY_WORDS = r"تم انشاوه|تم انشاءه|تم حفظه|انحفظ|جاهز في|has been created|has been saved|was created"
ABOUT_WORDS = r"ملخص|شرح|تحليل|مراجع|ملاحظ|summary|explan|analysis|review|notes"
NEGATIONS = re.compile(r"\b(?:لم|لن|ما|لا|not|no|never|cannot)\b|n't\b")
CLAIM_PATTERNS = (
    re.compile(rf"(?:{MADE_WORDS})(?:(?!{ABOUT_WORDS}).){{0,60}}?(?:{FILE_WORDS})"),
    re.compile(rf"(?:{FILE_WORDS}).{{0,60}}?(?:{READY_WORDS})"),
)
SENTENCE_END = re.compile(r"[\n؟?!،,؛;]|\.\s")


def claims_a_file(reply_text):
    for sentence in SENTENCE_END.split(normalize_text(reply_text)):
        if NEGATIONS.search(sentence):
            continue
        if any(pattern.search(sentence) for pattern in CLAIM_PATTERNS):
            return True
    return False
