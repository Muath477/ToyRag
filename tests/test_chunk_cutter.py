from app.chunk_cutter import CHUNK_SIZE, cut_text

MAX_SIZE = 1200


def test_short_text_is_one_chunk():
    assert cut_text("  مرحبا يا صديقي  ") == ["مرحبا يا صديقي"]


def test_empty_text_has_no_chunks():
    assert cut_text(" \n\n ") == []


def test_long_arabic_text_stays_within_limits():
    sentence = "هذه جملة عربية طويلة عن مشروع الجدران الطينية؟ "
    chunks = cut_text(sentence * 100)
    assert len(chunks) > 1
    assert all(len(chunk) <= MAX_SIZE for chunk in chunks)
    assert all(chunk.endswith("؟") for chunk in chunks)


def test_next_chunk_starts_with_the_end_of_the_last_one():
    paragraphs = [f"Paragraph {number} " + "word " * 120 for number in range(4)]
    chunks = cut_text("\n\n".join(paragraphs))
    assert "word" in chunks[1].split("Paragraph")[0]


def test_one_huge_word_is_cut_hard():
    chunks = cut_text("x" * (CHUNK_SIZE * 2 + 10))
    assert all(len(chunk) <= MAX_SIZE for chunk in chunks)
    assert len(chunks) == 3


def test_table_rows_and_code_keep_their_lines():
    rows = [f"صف {number},قهوة,{number * 3}" for number in range(200)]
    chunks = cut_text("\n".join(rows))
    assert len(chunks) > 1
    for chunk in chunks:
        assert all(line in rows for line in chunk.split("\n"))


def test_code_after_an_empty_line_keeps_its_indent():
    code = "def pay():\n    price = 3\n\n    return price"
    assert cut_text(code) == [code]
