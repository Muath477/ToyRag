from fastapi import Request


async def ask_browser_to_recheck(request: Request, call_next):
    response = await call_next(request)
    if request.method == "GET":
        response.headers["Cache-Control"] = "no-cache"
    return response
