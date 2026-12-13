from datetime import datetime, timedelta, timezone


def local_now(utc_offset_minutes):
    return datetime.now(timezone.utc) + timedelta(minutes=utc_offset_minutes)


def is_reply_time(whatsapp_settings, moment):
    start_hour = int(whatsapp_settings["start_hour"]) % 24
    end_hour = int(whatsapp_settings["end_hour"]) % 24
    hour = moment.hour
    if start_hour == end_hour:
        return True
    if start_hour < end_hour:
        return start_hour <= hour < end_hour
    return hour >= start_hour or hour < end_hour


def arrived_in_reply_time(whatsapp_settings, utc_time_text):
    try:
        arrival = datetime.fromisoformat(utc_time_text.replace("Z", "+00:00"))
    except ValueError:
        return False
    local_arrival = arrival + timedelta(minutes=int(whatsapp_settings["utc_offset_minutes"]))
    return is_reply_time(whatsapp_settings, local_arrival)
