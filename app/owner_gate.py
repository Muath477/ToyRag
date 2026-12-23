from fastapi import Request
from fastapi.responses import JSONResponse

from app import settings
from app.login_gate import signed_in_user
from app.session_servers import is_owner

READ_METHODS = {"GET", "HEAD", "OPTIONS"}
OWNER_ONLY_PATHS = ("/api/whatsapp", "/api/mcp-servers")
OWNER_ONLY_CHANGES = ("/api/connect", "/api/plugins", "/api/providers", "/api/engine", "/api/ollama/pull")
OWNER_ONLY_TEXT = "هذا الإعداد لصاحب الجهاز بس."


def needs_owner(method, path):
    if path.startswith(OWNER_ONLY_PATHS):
        return True
    return method not in READ_METHODS and path.startswith(OWNER_ONLY_CHANGES)


def owner_signed_in(cookies):
    user = signed_in_user(cookies)
    return user is not None and is_owner(user["email"])


async def check_owner(request: Request, call_next):
    if not settings.LOGIN_ON or not needs_owner(request.method, request.scope["path"]):
        return await call_next(request)
    if owner_signed_in(request.cookies):
        return await call_next(request)
    return JSONResponse({"detail": OWNER_ONLY_TEXT}, status_code=403)
