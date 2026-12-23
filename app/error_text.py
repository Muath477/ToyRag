import logging
import re

engine_log = logging.getLogger("toyrag.engine")

ARABIC_LETTER = re.compile("[\u0621-\u064a]")
ARABIC_START_LENGTH = 30
CONTEXT_FULL_TEXT = (
    "المحادثة صارت أطول من ذاكرة الموديل. ابدأ محادثة جديدة، "
    "أو كبّر TOYRAG_OLLAMA_CONTEXT في ملف .env وأعد تشغيل Toyrag."
)
EMPTY_REPLY_TEXT = (
    "الموديل ما رجّع ولا حرف. غالباً ذاكرة جهازك ما كفت لتحميله، "
    "أو هو لسه يفك ضغط الموديل لأول مرة. افتح الإعدادات واختر موديل أصغر، "
    "أو انتظر دقيقة وأعد الإرسال."
)
UNKNOWN_PROBLEM_TEXT = (
    "ما قدرت أكمل الرد. أرسل رسالتك مرة ثانية، ولو تكرر اختر موديل ثاني. "
    "تفاصيل الخطأ محفوظة في سجل Toyrag."
)
KEY_REFUSED_TEXT = "مفتاح الـ API مرفوض، أو ما له صلاحية على هذا الموديل. افتح الإعدادات وتأكد منه."
NO_CONNECTION_TEXT = (
    "ما قدرت أوصل للموديل. لو هو على جهازك تأكد إن Ollama شغّال، "
    "ولو هو من الإنترنت تأكد من اتصالك."
)
KNOWN_PROBLEMS = {
    "empty response": EMPTY_REPLY_TEXT,
    "did not produce an answer": "الموديل فكّر وما كتب جواب. أعد الإرسال، أو اختر موديل ثاني.",
    "provider refused": "الشركة رفضت هذا الطلب. ابدأ محادثة جديدة بصياغة مختلفة، أو اختر موديل ثاني.",
    "context length": CONTEXT_FULL_TEXT,
    "context window": CONTEXT_FULL_TEXT,
    "goose could not start a chat session": "goose ما قدر يبدأ المحادثة. افتح الإعدادات وتأكد إن الموديل جاهز.",
    "hermes could not start a chat session": (
        "Hermes ما قدر يبدأ المحادثة. Hermes يحتاج موديل يقرأ 64K على الأقل، "
        "جرّب موديل API أو ارجع لـ goose من الإعدادات."
    ),
    "requires more system memory": (
        "ذاكرة جهازك ما تكفي لهذا الموديل. افتح الإعدادات ← على جهازك واختر موديل أصغر، مثل qwen2.5:3b."
    ),
    "signal: killed": (
        "النظام أوقف الموديل لأن ذاكرة جهازك خلصت. افتح الإعدادات ← على جهازك، "
        "واختر موديل مكتوب جنبه إنه يناسب جهازك. لو ما عندك واحد، نزّل qwen2.5:3b."
    ),
    "process has terminated": (
        "الموديل وقف فجأة، وغالباً ذاكرة جهازك ما كفت. افتح الإعدادات ← على جهازك "
        "واختر موديل أصغر، مثل qwen2.5:3b."
    ),
    "does not support chat": "هذا موديل تضمين، يفهرس ملفاتك وما يحادث. اختر موديل محادثة من القائمة تحت الصندوق.",
    "does not support tools": "هذا الموديل ما يدعم الأدوات. اختر موديل يدعمها، مثل qwen2.5:3b.",
    "try pulling it first": "الموديل مو موجود على جهازك. افتح الإعدادات ← على جهازك ونزّله، أو اختر موديل ثاني.",
    "resource not found": "ما لقيت هذا الموديل عند الشركة. افتح الإعدادات وتأكد من اسمه، أو اختر موديل ثاني.",
    "current quota": "رصيدك عند شركة الـ API خلص. اشحن حسابك عندهم، أو اختر موديل ثاني.",
    "credits": "رصيدك عند شركة الـ API خلص. اشحن حسابك عندهم، أو اختر موديل ثاني.",
    "rate limit": "شركة الـ API رفضت الطلب لأنك وصلت الحد. جرّب بعد شوي.",
    "http 429": "شركة الـ API رفضت الطلب لأنك وصلت الحد. جرّب بعد شوي.",
    "authentication": KEY_REFUSED_TEXT,
    "api key": KEY_REFUSED_TEXT,
    "401 unauthorized": KEY_REFUSED_TEXT,
    "http 401": KEY_REFUSED_TEXT,
    "connection refused": NO_CONNECTION_TEXT,
    "network error": NO_CONNECTION_TEXT,
}


def starts_in_arabic(text):
    return ARABIC_LETTER.search(text[:ARABIC_START_LENGTH]) is not None


def explain_problem(text):
    if starts_in_arabic(text):
        return text
    engine_log.warning("engine problem: %s", text)
    lowered = text.lower()
    for known_text, arabic_text in KNOWN_PROBLEMS.items():
        if known_text in lowered:
            return arabic_text
    return UNKNOWN_PROBLEM_TEXT
