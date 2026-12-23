PULL_PROBLEMS = {
    "file does not exist": "ما لقيت موديل بهالاسم في مكتبة Ollama. تأكد من الاسم والحجم.",
    "not found": "ما لقيت موديل بهالاسم في مكتبة Ollama. تأكد من الاسم والحجم.",
    "no space left": "المساحة في جهازك ما تكفي. فضّ مساحة وجرّب مرة ثانية.",
    "no such host": "ما قدرت أوصل لمكتبة Ollama. تأكد من النت وجرّب مرة ثانية.",
    "timeout": "النت بطيء وانقطع التنزيل. جرّب مرة ثانية ويكمل من وين وقف.",
    "requires a newer version": "هذا الموديل يحتاج نسخة أحدث من Ollama. حدّث Ollama وجرّب مرة ثانية.",
}


def explain_pull_problem(text):
    lowered = text.lower()
    for known_text, arabic_text in PULL_PROBLEMS.items():
        if known_text in lowered:
            return arabic_text
    return f"Ollama وقف التنزيل. جرّب مرة ثانية. التفاصيل: {text}"
