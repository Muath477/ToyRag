import json
import os
import re
import shlex
import threading
from urllib.parse import urlparse

URL_MAX_LENGTH = 500
servers_lock = threading.Lock()


class McpServerError(Exception):
    pass


def read_mcp_servers(servers_file):
    if not os.path.isfile(servers_file):
        return []
    with open(servers_file, encoding="utf-8") as saved_file:
        try:
            servers = json.load(saved_file)
        except ValueError:
            return []
    if not isinstance(servers, list):
        return []
    return [server for server in servers if is_saved_server(server)]


def is_saved_server(server):
    if not isinstance(server, dict):
        return False
    has_address = isinstance(server.get("url"), str) or isinstance(server.get("command"), str)
    return isinstance(server.get("name"), str) and has_address


def write_mcp_servers(servers_file, servers):
    folder = os.path.dirname(servers_file)
    if folder:
        os.makedirs(folder, exist_ok=True)
    unfinished_file = servers_file + ".tmp"
    with open(unfinished_file, "w", encoding="utf-8") as saved_file:
        json.dump(servers, saved_file, ensure_ascii=False, indent=2)
    os.replace(unfinished_file, servers_file)


def check_server_name(name):
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,40}", name):
        raise McpServerError("name must be English letters, numbers, - or _")


def check_server_details(name, url):
    check_server_name(name)
    if len(url) > URL_MAX_LENGTH or re.search(r"\s", url):
        raise McpServerError(f"url must have no spaces and at most {URL_MAX_LENGTH} characters")
    address = urlparse(url)
    if address.scheme not in ("http", "https") or not address.hostname:
        raise McpServerError("url must start with http:// or https://")


def is_url_taken(server, new_server):
    same_url = "url" in new_server and server.get("url") == new_server["url"]
    return same_url and server["name"] != new_server["name"]


def save_server(servers_file, new_server):
    with servers_lock:
        servers = []
        for server in read_mcp_servers(servers_file):
            if is_url_taken(server, new_server):
                raise McpServerError(f"this url is already saved as {server['name']}")
            if server["name"] != new_server["name"]:
                servers.append(server)
        servers.append(new_server)
        write_mcp_servers(servers_file, servers)
    return new_server


def add_mcp_server(servers_file, name, url):
    name = name.strip()
    url = url.strip()
    check_server_details(name, url)
    return save_server(servers_file, {"name": name, "url": url})


def add_mcp_command(servers_file, name, command_line):
    name = name.strip()
    check_server_name(name)
    try:
        parts = shlex.split(command_line)
    except ValueError:
        raise McpServerError("command has a quote that is not closed")
    if not parts or len(command_line) > URL_MAX_LENGTH:
        raise McpServerError(f"command must have text and at most {URL_MAX_LENGTH} characters")
    return save_server(servers_file, {"name": name, "command": parts[0], "args": parts[1:]})


def remove_mcp_server(servers_file, name):
    with servers_lock:
        servers = []
        for server in read_mcp_servers(servers_file):
            if server["name"] != name:
                servers.append(server)
        write_mcp_servers(servers_file, servers)


def make_session_server(server):
    if "url" in server:
        return {"type": "http", "name": server["name"], "url": server["url"], "headers": []}
    args = [arg for arg in server.get("args", []) if isinstance(arg, str)]
    return {"name": server["name"], "command": server["command"], "args": args, "env": []}


def make_session_servers(servers_file):
    return [make_session_server(server) for server in read_mcp_servers(servers_file)]
