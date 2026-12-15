import re

CHUNK_SIZE = 900
OVERLAP_SIZE = 150
SPLITTERS = [re.compile(r"(?<=[.؟?!؛])\s+"), re.compile(r"\s+")]


def pack_pieces(pieces, joiner):
    packed = []
    for piece in pieces:
        if packed and len(packed[-1]) + len(joiner) + len(piece) <= CHUNK_SIZE:
            packed[-1] += joiner + piece
        else:
            packed.append(piece)
    return packed


def split_piece(text, level=0):
    if len(text) <= CHUNK_SIZE:
        return [text]
    if level == len(SPLITTERS):
        return [text[start:start + CHUNK_SIZE] for start in range(0, len(text), CHUNK_SIZE)]
    pieces = []
    for part in SPLITTERS[level].split(text):
        pieces += split_piece(part, level + 1)
    return pack_pieces(pieces, " ")


def overlap_tail(text):
    tail = text[-OVERLAP_SIZE:]
    space = tail.find(" ")
    if 0 <= space < len(tail) - 1:
        return tail[space + 1:]
    return tail


def cut_text(text):
    pieces = []
    for paragraph in re.split(r"\n\s*\n", text.strip()):
        if paragraph.strip():
            pieces += split_piece(paragraph.strip())
    chunks = pack_pieces(pieces, "\n\n")
    with_overlap = chunks[:1]
    for number in range(1, len(chunks)):
        with_overlap.append(overlap_tail(chunks[number - 1]) + " " + chunks[number])
    return with_overlap
