from app.chat_prompt import build_prompt
from app.voice_rules import FILE_RULES, VOICE_RULES


def test_voice_rules_reach_a_plain_question():
    prompt = build_prompt("كيف أشغل المشروع؟", "", "", [])
    assert VOICE_RULES in prompt
    assert prompt.endswith("كيف أشغل المشروع؟")


def test_voice_rules_stay_when_the_chat_has_history():
    earlier = [{"role": "user", "text": "مرحبا"}, {"role": "assistant", "text": "هلا"}]
    prompt = build_prompt("وش بعد؟", "", "", earlier)
    assert VOICE_RULES in prompt
    assert "<earlier_messages>" in prompt


def test_later_messages_carry_only_the_file_rules():
    prompt = build_prompt("وش بعد؟", "", "", [], first_message=False)
    assert FILE_RULES in prompt
    assert VOICE_RULES not in prompt


def test_voice_never_hides_that_it_is_an_ai():
    assert "say you are Toyrag, an AI" in VOICE_RULES
    assert "You are a person" not in VOICE_RULES


def test_voice_block_stays_short():
    assert len(VOICE_RULES) <= 820


def test_voice_rules_ban_the_robot_phrases():
    assert "ليس مجرد" in VOICE_RULES
    assert "emoji" in VOICE_RULES
