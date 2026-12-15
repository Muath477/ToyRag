import re

HARAKAT = re.compile("[\u064b-\u065f\u0670\u06df-\u06ed\u0640]")
LETTER_FORMS = str.maketrans({"إ": "ا", "أ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي"})
ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
NORMALIZER_VERSION = "1"
WORD_LIMIT = 16
COMMON_WORDS = {
    "الحين", "ابغي", "ابغاك", "ابي", "ابيك", "كيف", "عشان", "هذا", "هذي", "اللي", "انت",
    "انا", "علي", "وش", "ايش", "مثل", "كذا", "في", "من", "الي", "عن", "مع", "هل", "او",
    "the", "and", "you", "for", "with", "what", "how", "this", "that", "are", "was", "is",
}


def normalize_text(text):
    text = HARAKAT.sub("", text).translate(LETTER_FORMS).translate(ARABIC_DIGITS)
    text = re.sub(r"ة\b", "ه", text)
    return text.lower()


def pick_search_words(text):
    words = []
    for word in re.findall(r"\w{2,}", normalize_text(text)):
        if word not in COMMON_WORDS and word not in words:
            words.append(word)
    return words[:WORD_LIMIT]
