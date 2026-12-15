from app import settings

EMBEDDING_WORD = "embed"
EMBEDDING_FAMILIES = (
    "all-minilm",
    "bge-",
    "gte-",
    "e5-",
    "paraphrase-",
)


def bare_name(model_name):
    return str(model_name).strip().lower()


def is_embedding_name(model_name):
    name = bare_name(model_name)
    if name == "":
        return False
    if name == bare_name(settings.EMBED_MODEL):
        return True
    if EMBEDDING_WORD in name:
        return True
    return name.startswith(EMBEDDING_FAMILIES)
