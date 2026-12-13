import json
import os
import re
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
    return isinstance(server.get("name"), str) and isinstance(server.get("url"), str)


def write_mcp_servers(servers_file, servers):
    folder = os.path.dirname(servers_file)
    if folder:
        os.makedirs(folder, exist_ok=True)
    unfinished_file = servers_file + ".tmp"
    with open(unfinished_file, "w", encoding="utf-8") as saved_file:
        json.dump(servers, saved_file, ensure_ascii=False, indent=2)
    os.replace(unfinished_file, servers_file)


def check_server_details(name, url):
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,40}", name):
        raise McpServerError("name must be English letters, numbers, - or _")
    if len(url) > URL_MAX_LENGTH or re.search(r"\s", url):
        raise McpServerError(f"url must have no spaces and at most {URL_MAX_LENGTH} characters")
    address = urlparse(url)
    if address.scheme not in ("http", "https") or not address.hostname:
        raise McpServerError("url must start with http:// or https://")


def add_mcp_server(servers_file, name, url):
    name = name.strip()
    url = url.strip()
    check_server_details(name, url)
    with servers_lock:
        servers = []
        for server in read_mcp_servers(servers_file):
            if server["url"] == url and server["name"] != name:
                raise McpServerError(f"this url is already saved as {server['name']}")
            if server["name"] != name:
                servers.append(server)
        servers.append({"name": name, "url": url})
        write_mcp_servers(servers_file, servers)
    return {"name": name, "url": url}


def remove_mcp_server(servers_file, name):
    with servers_lock:
        servers = []
        for server in read_mcp_servers(servers_file):
            if server["name"] != name:
                servers.append(server)
        write_mcp_servers(servers_file, servers)


def make_session_servers(servers_file):
    session_servers = []
    for server in read_mcp_servers(servers_file):
        session_servers.append(
            {"type": "http", "name": server["name"], "url": server["url"], "headers": []}
        )
    return session_servers
