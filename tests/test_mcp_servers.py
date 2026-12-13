import os

import pytest

from app.mcp_servers import (
    McpServerError,
    add_mcp_command,
    add_mcp_server,
    make_session_servers,
    read_mcp_servers,
    remove_mcp_server,
)


def test_saving_trims_name_and_url(tmp_path):
    servers_file = str(tmp_path / "servers.json")
    saved = add_mcp_server(servers_file, "  docs ", " https://docs.example.com/mcp \n")
    assert saved == {"name": "docs", "url": "https://docs.example.com/mcp"}


LONG_URL = "https://x.com/" + "a" * 500
BAD_URLS = ["file:///etc/passwd", "http://", "http://:80", "https://a b.com", LONG_URL]


@pytest.mark.parametrize("url", BAD_URLS)
def test_bad_urls_are_refused(tmp_path, url):
    with pytest.raises(McpServerError):
        add_mcp_server(str(tmp_path / "servers.json"), "docs", url)


def test_same_url_under_another_name_is_refused(tmp_path):
    servers_file = str(tmp_path / "servers.json")
    add_mcp_server(servers_file, "docs", "https://docs.example.com/mcp")
    with pytest.raises(McpServerError):
        add_mcp_server(servers_file, "docs-again", "https://docs.example.com/mcp")
    assert len(read_mcp_servers(servers_file)) == 1


def test_saving_leaves_no_unfinished_file(tmp_path):
    servers_file = str(tmp_path / "servers.json")
    add_mcp_server(servers_file, "docs", "https://docs.example.com/mcp")
    remove_mcp_server(servers_file, "docs")
    assert os.listdir(tmp_path) == ["servers.json"]


def test_broken_file_reads_as_empty(tmp_path):
    servers_file = tmp_path / "servers.json"
    servers_file.write_bytes(b"\xff\xfe broken")
    assert read_mcp_servers(str(servers_file)) == []


def test_command_server_is_saved_and_sent_to_goose(tmp_path):
    servers_file = str(tmp_path / "servers.json")
    saved = add_mcp_command(servers_file, "whatsapp", 'npx -y "some server" --flag')
    assert saved == {"name": "whatsapp", "command": "npx", "args": ["-y", "some server", "--flag"]}
    sent = make_session_servers(servers_file)
    assert sent == [{"name": "whatsapp", "command": "npx", "args": ["-y", "some server", "--flag"], "env": []}]


@pytest.mark.parametrize("command", ["", "   ", 'npx "open'])
def test_bad_commands_are_refused(tmp_path, command):
    with pytest.raises(McpServerError):
        add_mcp_command(str(tmp_path / "servers.json"), "whatsapp", command)
