CONTEXT_FULL_TEXT = (
    "المحادثة صارت أطول من ذاكرة الموديل. ابدأ محادثة جديدة، "
    "أو كبّر TOYRAG_OLLAMA_CONTEXT في ملف .env وأعد تشغيل Toyrag."
)
EMPTY_REPLY_TEXT = (
    "الموديل ما رجّع ولا حرف. غالباً ذاكرة جهازك ما كفت لتحميله، "
    "أو هو لسه يفك ضغط الموديل لأول مرة. افتح الإعدادات واختر موديل أصغر، "
    "أو انتظر دقيقة وأعد الإرسال."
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
    "does not support chat": (
        "هذا موديل تضمين، يفهرس ملفاتك وما يحادث. اختر موديل محادثة من القائمة تحت الصندوق."
    ),
    "signal: killed": (
        "النظام أوقف الموديل لأن ذاكرة جهازك خلصت. اختر موديل أصغر، "
        "أو سكّر البرامج الثقيلة وجرّب مرة ثانية."
    ),
    "process has terminated": (
        "الموديل وقف فجأة، وغالباً السبب إن ذاكرة جهازك ما كفت. جرّب موديل أصغر."
    ),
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
