from app.arabic_text import normalize_text, pick_search_words


def test_harakat_and_tatweel_are_removed():
    assert normalize_text("مَدْرَسَة") == "مدرسه"
    assert normalize_text("الـــعــربية") == "العربيه"


def test_alef_forms_and_ya_are_unified():
    assert normalize_text("إسلام أحمد آمن ٱلله مستشفى") == "اسلام احمد امن الله مستشفي"


def test_digits_and_latin_case():
    assert normalize_text("عام ٢٠٢٦ RAG") == "عام 2026 rag"


def test_search_words_skip_common_words_and_repeats():
    assert pick_search_words("وش خطة المشروع؟ خطة المشروع في RAG") == ["خطه", "المشروع", "rag"]
