import threading
import time

MAX_TRIES = 10
WINDOW_SECONDS = 5 * 60
TOO_MANY_TEXT = "محاولات كثيرة. انتظر 5 دقايق وجرّب مرة ثانية."

login_tries = {}
tries_lock = threading.Lock()


class TooManyTries(Exception):
    pass


def read_clock():
    return time.monotonic()


def forget_old_tries(now):
    for email in list(login_tries):
        recent_times = [tried_at for tried_at in login_tries[email] if now - tried_at < WINDOW_SECONDS]
        if recent_times:
            login_tries[email] = recent_times
        else:
            del login_tries[email]


def count_login_try(email):
    now = read_clock()
    with tries_lock:
        forget_old_tries(now)
        email_tries = login_tries.setdefault(email, [])
        if len(email_tries) >= MAX_TRIES:
            raise TooManyTries(TOO_MANY_TEXT)
        email_tries.append(now)


def clear_login_tries(email):
    with tries_lock:
        login_tries.pop(email, None)
