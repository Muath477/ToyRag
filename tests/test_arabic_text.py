from app.arabic_text import normalize_text, pick_search_words, write_search_query


def test_harakat_and_tatweel_are_removed():
    assert normalize_text("مَدْرَسَة") == "مدرسه"
    assert normalize_text("الـــعــربية") == "العربيه"


def test_alef_forms_and_ya_are_unified():
    assert normalize_text("إسلام أحمد آمن ٱلله مستشفى") == "اسلام احمد امن الله مستشفي"


def test_digits_and_latin_case():
    assert normalize_text("عام ٢٠٢٦ RAG") == "عام 2026 rag"


def test_search_words_skip_common_words_and_repeats():
    assert pick_search_words("وش خطة المشروع؟ خطة المشروع في RAG") == ["خطه", "المشروع", "rag"]


def test_a_word_is_searched_with_and_without_its_prefix():
    query = write_search_query("للرحلة")
    assert '"رحله"*' in query
    assert '"الرحله"*' in query


def test_a_short_word_keeps_its_first_letter():
    assert '"تاب"' not in write_search_query("كتاب")


def test_english_words_get_no_arabic_prefix():
    assert write_search_query("RAG plan") == '"rag"* OR "plan"*'
