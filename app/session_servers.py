from app import settings
from app.mcp_servers import make_session_servers
from app.user_store import first_user_email


def is_owner(account):
    return not settings.LOGIN_ON or account == first_user_email(settings.USERS_FILE)


def pick_session_servers(account):
    return make_session_servers(settings.MCP_SERVERS_FILE) if is_owner(account) else []
