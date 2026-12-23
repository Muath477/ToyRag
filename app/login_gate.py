from urllib.parse import quote

from fastapi import Request
from fastapi.responses import JSONResponse, RedirectResponse

from app import settings
from app.user_store import find_session_user

SESSION_COOKIE = "toyrag_session"
OPEN_PREFIXES = ("/static/", "/app/assets/", "/api/auth/", "/mcp/")


def is_open_path(path):
    return path == "/login" or path.startswith(OPEN_PREFIXES)


def signed_in_user(cookies):
    return find_session_user(settings.USERS_FILE, cookies.get(SESSION_COOKIE, ""))


def needs_login(cookies):
    return settings.LOGIN_ON and signed_in_user(cookies) is None


async def check_login(request: Request, call_next):
    path = request.scope["path"]
    if is_open_path(path) or not needs_login(request.cookies):
        return await call_next(request)
    if path.startswith("/api/"):
        return JSONResponse({"detail": "سجّل دخولك أول"}, status_code=401)
    address = "/login" if path == "/" else f"/login?next={quote(path)}"
    return RedirectResponse(address, status_code=303)
