CONTEXT_FULL_TEXT = (
    "المحادثة صارت أطول من ذاكرة الموديل. ابدأ محادثة جديدة، "
    "أو كبّر TOYRAG_OLLAMA_CONTEXT في ملف .env وأعد تشغيل Toyrag."
)
CONTEXT_MARKERS = ("context length", "context window", "too long for the model")
KNOWN_PROBLEMS = {
    "goose could not start a chat session": "goose ما قدر يبدأ المحادثة. افتح الإعدادات وتأكد إن الموديل جاهز.",
    "hermes could not start a chat session": (
        "Hermes ما قدر يبدأ المحادثة. Hermes يحتاج موديل يقرأ 64K على الأقل، "
        "جرّب موديل API أو ارجع لـ goose من الإعدادات."
    ),
    "connection refused": "ما قدرت أوصل للموديل. تأكد إن Ollama شغال.",
    "401": "مفتاح الـ API مرفوض. افتح الإعدادات وتأكد منه.",
    "rate limit": "شركة الـ API رفضت الطلب لأنك وصلت الحد. جرّب بعد شوي.",
}


def is_context_full(text):
    lowered = text.lower()
    return any(marker in lowered for marker in CONTEXT_MARKERS)


def explain_problem(text):
    if is_context_full(text):
        return CONTEXT_FULL_TEXT
    lowered = text.lower()
    for known_text, arabic_text in KNOWN_PROBLEMS.items():
        if known_text in lowered:
            return arabic_text
    return text
