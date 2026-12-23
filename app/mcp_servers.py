import json
import os
import threading

from app.mcp_server_checks import McpServerError, check_server_details, check_server_name, split_command
from app.save_json import save_json
from app.taken_name import TakenNameError

servers_lock = threading.Lock()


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


def is_url_taken(server, new_server):
    same_url = "url" in new_server and server.get("url") == new_server["url"]
    return same_url and server["name"] != new_server["name"]


def save_server(servers_file, new_server, replace):
    with servers_lock:
        servers = []
        for server in read_mcp_servers(servers_file):
            if is_url_taken(server, new_server):
                raise McpServerError(f"هذا الرابط مضاف عندك باسم {server['name']}.")
            if server["name"] != new_server["name"]:
                servers.append(server)
            elif not replace:
                raise TakenNameError()
        servers.append(new_server)
        save_json(servers_file, servers)
    return new_server


def add_mcp_server(servers_file, name, url, replace=True):
    name = name.strip()
    url = url.strip()
    check_server_details(name, url)
    return save_server(servers_file, {"name": name, "url": url}, replace)


def add_mcp_command(servers_file, name, command_line, replace=True):
    name = name.strip()
    check_server_name(name)
    parts = split_command(command_line)
    return save_server(servers_file, {"name": name, "command": parts[0], "args": parts[1:]}, replace)


def remove_mcp_server(servers_file, name):
    with servers_lock:
        servers = []
        for server in read_mcp_servers(servers_file):
            if server["name"] != name:
                servers.append(server)
        save_json(servers_file, servers)


def make_session_server(server):
    if "url" in server:
        return {"type": "http", "name": server["name"], "url": server["url"], "headers": []}
    args = [arg for arg in server.get("args", []) if isinstance(arg, str)]
    return {"name": server["name"], "command": server["command"], "args": args, "env": []}


def make_session_servers(servers_file):
    return [make_session_server(server) for server in read_mcp_servers(servers_file)]
