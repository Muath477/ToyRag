import os
import sys

import pytest

from app import settings

FAKE_GOOSE = f"{sys.executable} {os.path.join(os.path.dirname(__file__), 'fake_goose.py')}"


@pytest.fixture
def fake_goose(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "GOOSE_COMMAND", FAKE_GOOSE)
    monkeypatch.setattr(settings, "API_MODELS", "openai/model-a,openai/model-b")
    monkeypatch.setattr(settings, "OLLAMA_URL", "http://127.0.0.1:9")
    monkeypatch.setattr(settings, "SKILLS_FOLDER", str(tmp_path))
    monkeypatch.setattr(settings, "PLUGINS_FOLDER", str(tmp_path.parent / (tmp_path.name + "-plugins")))
    monkeypatch.setattr(settings, "WORK_FOLDER", str(tmp_path))
    return tmp_path
