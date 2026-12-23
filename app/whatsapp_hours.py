from datetime import datetime, timedelta, timezone


LATEST_REPLY_MINUTES = 30


def current_time():
    return datetime.now(timezone.utc)


def local_now(utc_offset_minutes):
    return current_time() + timedelta(minutes=utc_offset_minutes)


def is_reply_time(whatsapp_settings, moment):
    start_hour = int(whatsapp_settings["start_hour"]) % 24
    end_hour = int(whatsapp_settings["end_hour"]) % 24
    hour = moment.hour
    if start_hour == end_hour:
        return True
    if start_hour < end_hour:
        return start_hour <= hour < end_hour
    return hour >= start_hour or hour < end_hour


def read_arrival(utc_time_text):
    try:
        return datetime.fromisoformat(utc_time_text.replace("Z", "+00:00"))
    except ValueError:
        return None


def is_recent(utc_time_text):
    arrival = read_arrival(utc_time_text)
    return arrival is not None and current_time() - arrival <= timedelta(minutes=LATEST_REPLY_MINUTES)


def arrived_in_reply_time(whatsapp_settings, utc_time_text):
    arrival = read_arrival(utc_time_text)
    if arrival is None:
        return False
    local_arrival = arrival + timedelta(minutes=int(whatsapp_settings["utc_offset_minutes"]))
    return is_reply_time(whatsapp_settings, local_arrival)


def write_hour(hour):
    if hour % 24 == 0:
        return "12 منتصف الليل"
    if hour == 12:
        return "12 الظهر"
    return f"{hour} صباحاً" if hour < 12 else f"{hour - 12} مساءً"


def write_reply_hours(whatsapp_settings):
    start_hour = int(whatsapp_settings["start_hour"])
    end_hour = int(whatsapp_settings["end_hour"])
    if start_hour == end_hour:
        return "طول اليوم"
    return f"من {write_hour(start_hour)} إلى {write_hour(end_hour)}"
