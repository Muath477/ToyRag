import re

ENGINE_NOTES = (
    ("The model returned an empty response.", "Please resend your message to continue."),
    ("The model finished thinking but did not produce an answer.", "Please resend your message to continue."),
    ("The provider refused this request.", "is likely to be refused again."),
    ("Ran into this error trying to compact:", "Please try again or create a new session"),
    ("Ran into this error:", "Please retry if you think this is a transient or recoverable error."),
    ("Network error:", "Please resend your message to try again."),
    ("Context length exceeded:", "The conversation is too long for the model's context window."),
    ("Credits exhausted:", "then resend your message to continue."),
    ("Please check your account with your provider", "then resend your message to continue."),
)
HERMES_FAILURE = re.compile(r"API call failed after \d+ retries: ")


def is_engine_note(text):
    text = text.strip()
    if HERMES_FAILURE.match(text):
        return True
    for note_start, note_end in ENGINE_NOTES:
        if text.startswith(note_start) and text.endswith(note_end):
            return True
    return False
