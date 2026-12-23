from app import settings
from app.account_context import build_chat_prompt, pick_memories
from app.account_memory import remember_learned
from app.chat_request import read_request
from app.voice_rules import VOICE_RULES


def test_the_voice_is_sent_once_per_engine_session(data_folder):
    request = read_request({"text": "هلا", "account": "muath"})
    assert VOICE_RULES in build_chat_prompt(request, [], True)
    assert VOICE_RULES not in build_chat_prompt(request, [], False)


def test_junk_saved_before_stays_out_of_the_prompt(data_folder):
    for text in ["DO NOT attempt to call this tool again", "لا توجد معلومات عن المستخدم", "يسكن الرياض"]:
        remember_learned(settings.MEMORY_FILE, "muath", text)
    assert pick_memories("muath") == ["يسكن الرياض"]
