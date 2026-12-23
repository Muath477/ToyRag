import secrets

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel

from app import settings
from app.chat_owner import give_old_chats_to_first_user
from app.google_login import google_address, google_is_ready, read_google_account
from app.login_gate import SESSION_COOKIE, signed_in_user
from app.login_limit import TooManyTries, clear_login_tries, count_login_try
from app.react_pages import react_page
from app.user_store import SESSION_SECONDS, UserError, add_user, check_login, end_session
from app.user_store import find_or_add_google_user, start_session

auth_router = APIRouter()
STATE_COOKIE = "toyrag_google_state"
MIN_PASSWORD_LENGTH = 6


class LoginForm(BaseModel):
    email: str
    password: str
    name: str = ""


def with_session(request, response, user):
    token = start_session(settings.USERS_FILE, user["id"])
    give_old_chats_to_first_user()
    on_https = request.url.scheme == "https"
    response.set_cookie(
        SESSION_COOKIE, token, max_age=SESSION_SECONDS, httponly=True, samesite="lax", secure=on_https
    )
    return response


def clean_form(form):
    email = form.email.strip().lower()
    if "@" not in email or len(email) > 200:
        raise HTTPException(status_code=400, detail="اكتب بريد صحيح")
    if len(form.password) < MIN_PASSWORD_LENGTH:
        raise HTTPException(status_code=400, detail="كلمة المرور لازم تكون 6 حروف أو أكثر")
    return form.name.strip()[:80], email


@auth_router.get("/login")
def login_page(request: Request):
    if signed_in_user(request.cookies):
        return RedirectResponse("/", status_code=303)
    return react_page()


@auth_router.post("/api/auth/register")
def register(form: LoginForm, request: Request):
    name, email = clean_form(form)
    try:
        user = add_user(settings.USERS_FILE, name, email, form.password)
    except UserError as problem:
        raise HTTPException(status_code=409, detail=str(problem))
    return with_session(request, JSONResponse(user), user)


@auth_router.post("/api/auth/login")
def login(form: LoginForm, request: Request):
    email = form.email.strip().lower()
    try:
        count_login_try(email)
        user = check_login(settings.USERS_FILE, email, form.password)
    except TooManyTries as problem:
        raise HTTPException(status_code=429, detail=str(problem))
    except UserError as problem:
        raise HTTPException(status_code=401, detail=str(problem))
    clear_login_tries(email)
    return with_session(request, JSONResponse(user), user)


@auth_router.post("/api/auth/logout")
def logout(request: Request):
    end_session(settings.USERS_FILE, request.cookies.get(SESSION_COOKIE, ""))
    response = JSONResponse({"done": True})
    response.delete_cookie(SESSION_COOKIE)
    return response


@auth_router.get("/api/auth/me")
def who_am_i(request: Request):
    user = signed_in_user(request.cookies)
    if user is None:
        raise HTTPException(status_code=401, detail="سجّل دخولك أول")
    return user


@auth_router.get("/api/auth/options")
def login_options():
    return {"google": google_is_ready()}


@auth_router.get("/api/auth/google")
def start_google():
    if not google_is_ready():
        return RedirectResponse("/login?error=google_not_configured", status_code=303)
    state = secrets.token_urlsafe(24)
    response = RedirectResponse(google_address(state), status_code=303)
    response.set_cookie(STATE_COOKIE, state, max_age=600, httponly=True, samesite="lax")
    return response


@auth_router.get("/api/auth/google/callback")
def finish_google(request: Request, code: str = "", state: str = ""):
    if not code or not state or state != request.cookies.get(STATE_COOKIE):
        return RedirectResponse("/login?error=google_state", status_code=303)
    try:
        name, email = read_google_account(code)
        user = find_or_add_google_user(settings.USERS_FILE, name, email)
    except UserError as problem:
        return RedirectResponse(f"/login?error={problem}", status_code=303)
    response = with_session(request, RedirectResponse("/", status_code=303), user)
    response.delete_cookie(STATE_COOKIE)
    return response
