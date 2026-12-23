from app import settings
from app.account_context import build_chat_prompt
from app.chat_history import create_chat, save_message
from app.chat_mentions import read_chat_mentions
from app.chat_request import read_request


def make_chat(title, question, answer):
    chat_id = create_chat(settings.HISTORY_FILE, "muath", title)["id"]
    save_message(settings.HISTORY_FILE, chat_id, "user", question)
    save_message(settings.HISTORY_FILE, chat_id, "assistant", answer)
    return chat_id


def test_a_mention_is_read_and_taken_out_of_the_question():
    chat_ids, clean_text = read_chat_mentions("قارن &3 مع &7 لو سمحت")
    assert chat_ids == [3, 7]
    assert "&" not in clean_text


def test_only_three_chats_are_taken():
    chat_ids, _ = read_chat_mentions("&1 &2 &3 &4 &5")
    assert chat_ids == [1, 2, 3]


def test_the_shown_text_carries_the_title_not_the_number(data_folder):
    chat_id = make_chat("خطة السفر", "وين أروح", "جدة حلوة")
    request = read_request({"text": f"ذكّرني وش قلنا في &{chat_id}", "account": "muath"})
    assert "«خطة السفر»" in request["shown_text"]
    assert request["chats"] == [chat_id]


def test_the_mentioned_chat_lands_in_the_prompt(data_folder):
    chat_id = make_chat("خطة السفر", "وين أروح", "جدة حلوة")
    request = read_request({"text": f"كمّل من &{chat_id}", "account": "muath"})
    prompt_text = build_chat_prompt(request, [], True)
    assert "خطة السفر" in prompt_text
    assert "جدة حلوة" in prompt_text


def test_a_long_mentioned_chat_keeps_its_newest_messages(data_folder):
    chat_id = make_chat("قاعدة البيانات", "البداية " + "س" * 3000, "ج" * 3000)
    save_message(settings.HISTORY_FILE, chat_id, "user", "القرار النهائي: نستخدم بوستقرس")
    request = read_request({"text": f"وش قررنا في &{chat_id}", "account": "muath"})
    prompt_text = build_chat_prompt(request, [], True)
    assert "القرار النهائي: نستخدم بوستقرس" in prompt_text
    assert "البداية" not in prompt_text


def test_another_persons_chat_never_leaks(data_folder):
    chat_id = make_chat("سر", "كلمة السر", "لا تقولها")
    request = read_request({"text": f"وش في &{chat_id}", "account": "sara"})
    prompt_text = build_chat_prompt(request, [], True)
    assert "لا تقولها" not in prompt_text
    assert "سر»" not in request["shown_text"]
