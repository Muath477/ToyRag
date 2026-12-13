import json
import urllib.parse
import urllib.request

from app import settings
from app.user_store import UserError

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USER_URL = "https://www.googleapis.com/oauth2/v3/userinfo"


def google_is_ready():
    return bool(settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET)


def google_address(state):
    query = urllib.parse.urlencode({
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "prompt": "select_account",
    })
    return f"{GOOGLE_AUTH_URL}?{query}"


def read_json(request):
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            return json.loads(response.read().decode("utf-8"))
    except (OSError, ValueError) as problem:
        raise UserError("google_token") from problem


def ask_for_token(code):
    form = urllib.parse.urlencode({
        "code": code,
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "grant_type": "authorization_code",
    }).encode("utf-8")
    answer = read_json(urllib.request.Request(GOOGLE_TOKEN_URL, data=form, method="POST"))
    return answer.get("access_token", "")


def read_google_account(code):
    token = ask_for_token(code)
    request = urllib.request.Request(GOOGLE_USER_URL, headers={"Authorization": f"Bearer {token}"})
    profile = read_json(request)
    email = profile.get("email", "")
    if not email or not profile.get("email_verified"):
        raise UserError("google_userinfo")
    return profile.get("name") or "", email.lower()
