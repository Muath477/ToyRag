import re

SERVICES = [
    ("whatsapp", "الواتساب", "", False, ("واتساب", "واتس", "وتساب", "واتسب", "whatsapp", "whats", "wa")),
    ("browser", "المتصفح", "", False, ("متصفح", "المتصفح", "browser", "كروم", "chrome")),
    ("site", "يوتيوب", "youtube.com", False, ("يوتيوب", "يوتيب", "youtube", "yt")),
    ("site", "قوقل", "google.com", False, ("قوقل", "جوجل", "غوغل", "google")),
    ("site", "ويكيبيديا", "wikipedia.org", False, ("ويكيبيديا", "ويكي", "wikipedia")),
    ("site", "أمازون", "amazon.sa", False, ("امازون", "أمازون", "amazon")),
    ("site", "نون", "noon.com", False, ("نون", "noon")),
    ("site", "قيت هب", "github.com", True, ("قيت هب", "قيتهب", "جيت هب", "github")),
    ("site", "جيميل", "mail.google.com", True, ("جيميل", "قيميل", "الايميل", "الإيميل", "gmail")),
    ("site", "إكس", "x.com", True, ("تويتر", "اكس", "إكس", "twitter", "x")),
    ("site", "انستقرام", "instagram.com", True, ("انستقرام", "انستا", "إنستقرام", "instagram", "insta")),
    ("site", "لينكدإن", "linkedin.com", True, ("لينكدان", "لينكد ان", "لينكدإن", "linkedin")),
    ("site", "سناب", "snapchat.com", True, ("سناب", "سناب شات", "snapchat", "snap")),
    ("site", "تيك توك", "tiktok.com", True, ("تيك توك", "تيكتوك", "tiktok")),
]
DOMAIN = re.compile(r"^(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?:/\S*)?$")


def clean_name(name):
    name = re.sub(r"[.!؟?،,]+$", "", str(name).strip().lower())
    name = re.sub(r"^(?:مع|على|ب)\s*", "", name).strip()
    short_name = name[2:] if name.startswith("ال") and len(name) > 4 else name
    return name, short_name


def find_service(name):
    full_name, short_name = clean_name(name)
    for kind, label, site, needs_login, aliases in SERVICES:
        if full_name in aliases or short_name in aliases:
            return {"kind": kind, "label": label, "site": site, "needsLogin": needs_login}
    domain = DOMAIN.match(full_name)
    if domain:
        return {"kind": "site", "label": domain.group(1), "site": domain.group(1), "needsLogin": False}
    return {"kind": "unknown", "label": full_name, "site": "", "needsLogin": False}
