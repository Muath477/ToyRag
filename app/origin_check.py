from urllib.parse import urlsplit

from fastapi import Request
from fastapi.responses import JSONResponse

STATE_CHANGING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


def is_other_site(request: Request):
    origin = request.headers.get("origin")
    if origin is None:
        return False
    origin_host = urlsplit(origin).netloc.lower()
    request_host = request.headers.get("host", "").lower()
    return origin_host != request_host


async def check_same_origin(request: Request, call_next):
    if request.method in STATE_CHANGING_METHODS and is_other_site(request):
        return JSONResponse({"detail": "Request from another site is not allowed"}, status_code=403)
    return await call_next(request)
