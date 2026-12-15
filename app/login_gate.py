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


async def check_login(request: Request, call_next):
    if not settings.LOGIN_ON or is_open_path(request.url.path):
        return await call_next(request)
    if signed_in_user(request.cookies):
        return await call_next(request)
    if request.url.path.startswith("/api/"):
        return JSONResponse({"detail": "سجّل دخولك أول"}, status_code=401)
    return RedirectResponse("/login", status_code=303)
