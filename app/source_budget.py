SOURCE_LIMIT = 6
PER_SOURCE_LIMIT = 2
TOKEN_BUDGET = 2000
CHARACTERS_PER_TOKEN = 3


def count_tokens(text):
    return len(text) // CHARACTERS_PER_TOKEN + 1


def is_current_chat(chunk, chat_id):
    return chunk["kind"] == "chat" and chunk["ref"].startswith(f"{chat_id}:")


def can_add(chunk, picked, used_tokens, attached_files):
    same_source = [item for item in picked if item["sourceId"] == chunk["source_id"]]
    if len(same_source) >= PER_SOURCE_LIMIT and chunk["source_id"] not in attached_files:
        return False
    return used_tokens + count_tokens(chunk["text"]) <= TOKEN_BUDGET


def write_source(number, chunk):
    return {
        "number": number, "title": chunk["title"], "kind": chunk["kind"],
        "text": chunk["text"], "sourceId": chunk["source_id"], "chunkId": chunk["id"],
    }


def pick_sources(chunks, chat_id, attached=()):
    picked = list(attached)
    attached_ids = {source["chunkId"] for source in attached}
    attached_files = {source["sourceId"] for source in attached}
    chunks = sorted(chunks, key=lambda chunk: chunk["source_id"] not in attached_files)
    used_tokens = sum(count_tokens(source["text"]) for source in attached)
    for chunk in chunks:
        if len(picked) >= SOURCE_LIMIT or is_current_chat(chunk, chat_id):
            continue
        if chunk["id"] in attached_ids:
            continue
        if can_add(chunk, picked, used_tokens, attached_files):
            used_tokens += count_tokens(chunk["text"])
            picked.append(write_source(len(picked) + 1, chunk))
    return picked
