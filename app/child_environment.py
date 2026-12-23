import os

from app.provider_list import PROVIDERS

SAFE_NAMES = {
    "PATH", "HOME", "USER", "LOGNAME", "SHELL", "LANG", "LANGUAGE", "TZ", "TERM", "TMPDIR", "TEMP", "TMP",
    "HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "ALL_PROXY",
    "SSL_CERT_FILE", "SSL_CERT_DIR", "REQUESTS_CA_BUNDLE", "CURL_CA_BUNDLE", "NODE_EXTRA_CA_CERTS",
    "SYSTEMROOT", "SYSTEMDRIVE", "WINDIR", "COMSPEC", "PATHEXT", "USERNAME", "USERPROFILE", "HOMEDRIVE", "HOMEPATH",
    "APPDATA", "LOCALAPPDATA", "PROGRAMDATA", "PROGRAMFILES", "PROGRAMFILES(X86)", "PROCESSOR_ARCHITECTURE",
    "OLLAMA_HOST", "LD_LIBRARY_PATH", "DISPLAY", "WAYLAND_DISPLAY", "XAUTHORITY", "PLAYWRIGHT_BROWSERS_PATH",
}
SAFE_PREFIXES = ("LC_", "XDG_")
NEVER_SHARED = {"GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REDIRECT_URI"}


def is_safe_name(name):
    return name.upper() in SAFE_NAMES or name.upper().startswith(SAFE_PREFIXES)


def make_child_environment(engine_prefix=""):
    environment = {}
    for name, value in os.environ.items():
        if is_safe_name(name) or (engine_prefix and name.startswith(engine_prefix)):
            environment[name] = value
    return environment


def provider_key_name(provider):
    return PROVIDERS[provider]["key_name"] if provider in PROVIDERS else ""


def read_provider_environment(provider):
    provider_prefix = provider.split("_")[0].upper() + "_"
    key_name = provider_key_name(provider)
    environment = {}
    for name, value in os.environ.items():
        if name in NEVER_SHARED:
            continue
        if name == key_name or name.startswith(provider_prefix):
            environment[name] = value
    return environment


def hide_provider_key(mcp_servers, provider):
    key_name = provider_key_name(provider)
    hidden_servers = []
    for server in mcp_servers:
        if key_name and "command" in server:
            hidden_key = {"name": key_name, "value": ""}
            server = {**server, "env": server.get("env", []) + [hidden_key]}
        hidden_servers.append(server)
    return hidden_servers
