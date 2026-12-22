import re

from app.arabic_text import normalize_text

PAST_WORDS = re.compile(
    r"\b(?:و|ف|ب)?(?:ال)?(?:قبل|سابق|سابقه|سابقا|قديم|قديمه|امس|محادثه|محادثات|محادثتنا)\b|"
    r"\b(?:تذكر|تتذكر|ذكرني|قلتلك|قلتلي|قررنا|اتفقنا|ناقشنا|تكلمنا|سالتك)\b|"
    r"\b(?:اخر مره|المره اللي|قلت لك|قلت لي)\b|"
    r"\b(?:before|earlier|previous|last time|remember|remind|yesterday|we talked|we decided?|"
    r"i told you|you told me|you said)\b"
)


def asks_about_past(text):
    return PAST_WORDS.search(normalize_text(text)) is not None
