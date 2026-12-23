from urllib.parse import urlsplit

from fastapi import Request
from fastapi.responses import JSONResponse

from app import settings

STATE_CHANGING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}
LOCAL_HOSTS = ("localhost", "127.0.0.1", "[::1]")
OTHER_HOST_TEXT = "هذا العنوان مو مسموح. افتح Toyrag من localhost، أو أضف العنوان في TOYRAG_ALLOWED_HOSTS."
OTHER_SITE_TEXT = "الطلب جاي من موقع ثاني، فما نفذته."


def remove_port(host):
    name, _, port = host.rpartition(":")
    return name if port.isdigit() else host


def is_allowed_host(host):
    added_hosts = [added.strip() for added in settings.ALLOWED_HOSTS.lower().split(",") if added.strip()]
    host_name = remove_port(host.strip().lower())
    return host_name in LOCAL_HOSTS or host_name in added_hosts


def is_other_site(request: Request):
    origin = request.headers.get("origin")
    if origin is None:
        return False
    origin_host = urlsplit(origin).netloc.lower()
    request_host = request.headers.get("host", "").lower()
    return origin_host != request_host


async def check_same_origin(request: Request, call_next):
    if not is_allowed_host(request.headers.get("host", "")):
        return JSONResponse({"detail": OTHER_HOST_TEXT}, status_code=403)
    if request.method in STATE_CHANGING_METHODS and is_other_site(request):
        return JSONResponse({"detail": OTHER_SITE_TEXT}, status_code=403)
    return await call_next(request)
