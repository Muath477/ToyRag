from app import settings
from app.embedder import EmbedTooSlow, ModelMissing, TextRefused

last_trouble = {"reason": ""}


def explain_trouble(problem):
    if isinstance(problem, ModelMissing):
        return f"تقدر تبحث فيه بالكلمات. للبحث بالمعنى نزّل موديل {settings.EMBED_MODEL} في Ollama."
    if isinstance(problem, EmbedTooSlow):
        return "تقدر تبحث فيه بالكلمات. موديل البحث بالمعنى بطيء الحين، وأعيد المحاولة كل دقيقة."
    if isinstance(problem, TextRefused):
        return "تقدر تبحث فيه بالكلمات. موديل البحث بالمعنى رفض النص، وأعيد المحاولة كل دقيقة."
    return "تقدر تبحث فيه بالكلمات. للبحث بالمعنى شغّل Ollama، وأعيد المحاولة كل دقيقة."


def note_trouble(problem):
    last_trouble["reason"] = explain_trouble(problem)


def clear_trouble():
    last_trouble["reason"] = ""


def index_trouble():
    return last_trouble["reason"]
