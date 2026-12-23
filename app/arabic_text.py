import re

HARAKAT = re.compile("[\u064b-\u065f\u0670\u06df-\u06ed\u0640]")
LETTER_FORMS = str.maketrans({"إ": "ا", "أ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي"})
ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
NORMALIZER_VERSION = "1"
WORD_LIMIT = 16
ARABIC_WORD = re.compile("[\u0621-\u064a]+")
ARTICLE_PREFIXES = ("وبال", "وال", "بال", "كال", "فال", "ولل", "ال", "لل")
LETTER_PREFIXES = ("و", "ب", "ل", "ك", "ف")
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


def strip_prefix(word):
    for prefix in ARTICLE_PREFIXES:
        if word.startswith(prefix) and len(word) - len(prefix) >= 3:
            return word[len(prefix):]
    if word[0] in LETTER_PREFIXES and len(word) >= 5:
        return word[1:]
    return word


def write_prefixed_searches(base, word):
    if len(base) < 3 or base in COMMON_WORDS:
        return []
    ending = "*" if len(base) > 3 else ""
    prefixes = ("",) + ARTICLE_PREFIXES + LETTER_PREFIXES
    return [f'"{prefix}{base}"{ending}' for prefix in prefixes if prefix + base != word]


def write_word_search(word):
    searches = [f'"{word}"*']
    if not ARABIC_WORD.fullmatch(word):
        return searches
    for base in dict.fromkeys((word, strip_prefix(word))):
        searches += write_prefixed_searches(base, word)
    return searches


def write_search_query(text):
    searches = []
    for word in pick_search_words(text):
        for search in write_word_search(word):
            if search not in searches:
                searches.append(search)
    return " OR ".join(searches)
