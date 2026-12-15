SOURCE_LIMIT = 6
PER_SOURCE_LIMIT = 2
TOKEN_BUDGET = 2000
CHARACTERS_PER_TOKEN = 3


def count_tokens(text):
    return len(text) // CHARACTERS_PER_TOKEN + 1


def is_current_chat(chunk, chat_id):
    return chunk["kind"] == "chat" and chunk["ref"].startswith(f"{chat_id}:")


def can_add(chunk, picked, used_tokens):
    same_source = [item for item in picked if item["sourceId"] == chunk["source_id"]]
    if len(same_source) >= PER_SOURCE_LIMIT:
        return False
    return used_tokens + count_tokens(chunk["text"]) <= TOKEN_BUDGET


def pick_sources(chunks, chat_id):
    picked = []
    used_tokens = 0
    for chunk in chunks:
        if len(picked) == SOURCE_LIMIT or is_current_chat(chunk, chat_id):
            continue
        if can_add(chunk, picked, used_tokens):
            used_tokens += count_tokens(chunk["text"])
            picked.append({
                "number": len(picked) + 1, "title": chunk["title"], "kind": chunk["kind"],
                "text": chunk["text"], "sourceId": chunk["source_id"], "chunkId": chunk["id"],
            })
    return picked
