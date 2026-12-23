import re

import yaml

from tests.test_code_rules import ROOT


def read_file(name):
    return (ROOT / name).read_text(encoding="utf-8")


def test_goose_version_is_fixed():
    dockerfile = read_file("Dockerfile")
    assert re.search(r"^ARG GOOSE_VERSION=v\d+\.\d+\.\d+$", dockerfile, re.MULTILINE)
    assert "download/stable" not in dockerfile


def test_docker_image_can_read_pdf():
    assert "poppler-utils" in read_file("Dockerfile")


def test_ollama_leaves_the_windows_port_free():
    services = yaml.safe_load(read_file("docker-compose.yml"))["services"]
    assert "ports" not in services["ollama"]


def test_toyrag_waits_until_ollama_answers():
    services = yaml.safe_load(read_file("docker-compose.yml"))["services"]
    assert services["ollama"]["healthcheck"]["test"] == ["CMD", "ollama", "list"]
    assert services["toyrag"]["depends_on"]["ollama"] == {"condition": "service_healthy"}


def test_windows_script_keeps_arabic_readable():
    script = (ROOT / "start-windows.ps1").read_bytes()
    assert script.startswith(b"\xef\xbb\xbf")
    assert script.count(b"\n") == script.count(b"\r\n")


def test_every_decision_is_in_the_list():
    decision_list = read_file("docs/adr/README.md")
    for path in (ROOT / "docs" / "adr").glob("[0-9]*.md"):
        assert f"({path.name})" in decision_list
