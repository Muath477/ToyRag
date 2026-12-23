import asyncio

import pytest
from fastapi.testclient import TestClient

from app import plugin_routes, plugin_upload
from app.main import app
from app.plugin_library import PluginError, list_plugins, make_plugin_name, read_plugin_file
from app.plugin_upload import install_plugin
from tests.test_plugin_details import upload
from tests.test_plugin_library import make_zip

SKILL = "---\nname: poster\n---\nBig"


@pytest.mark.parametrize("file_name, plugin_name", [
    ("بلوقني.zip", "بلوقني"),
    ("بلوقن الملصقات (2).zip", "بلوقن-الملصقات-2"),
    ("مُلصَق\u200f v1.zip", "ملصق-v1"),
    ("../../هروب.zip", "هروب"),
    ("Project Plugin.zip", "project-plugin"),
])
def test_zip_name_becomes_a_clean_folder_name(file_name, plugin_name):
    assert make_plugin_name(file_name) == plugin_name


@pytest.mark.parametrize("file_name", ["", "!!!.zip"])
def test_name_without_letters_is_explained_in_arabic(file_name):
    with pytest.raises(PluginError, match="سمّ الملف"):
        make_plugin_name(file_name)


def test_arabic_plugin_is_opened_switched_and_deleted():
    client = TestClient(app)
    assert upload(client, "بلوقني.zip", {"skills/poster/SKILL.md": SKILL}).json() == {"name": "بلوقني"}
    assert "بلوقني:poster" in [skill["name"] for skill in client.get("/api/skills").json()]
    file_answer = client.get("/api/plugins/بلوقني/file", params={"path": "skills/poster/SKILL.md"})
    assert file_answer.json()["content"] == SKILL
    assert client.put("/api/plugins/بلوقني/switch", json={"turnedOn": False}).status_code == 200
    assert client.delete("/api/plugins/بلوقني").json() == {"deleted": "بلوقني"}


def test_upload_does_not_block_other_requests(monkeypatch):
    def install_outside_the_loop(zip_bytes, file_name, plugins_folder):
        with pytest.raises(RuntimeError):
            asyncio.get_running_loop()
        return "kit"

    monkeypatch.setattr(plugin_routes, "install_plugin", install_outside_the_loop)
    assert upload(TestClient(app), "kit.zip", {"a.txt": "x"}).json() == {"name": "kit"}


def test_failed_swap_keeps_the_old_plugin(tmp_path, monkeypatch):
    install_plugin(make_zip({"a.txt": "old"}), "demo.zip", str(tmp_path))
    real_rename = plugin_upload.os.rename

    def fail_on_the_new_folder(old_path, new_path):
        if ".uploading-" in str(old_path):
            raise OSError("No space left on device")
        real_rename(old_path, new_path)

    monkeypatch.setattr(plugin_upload.os, "rename", fail_on_the_new_folder)
    with pytest.raises(PluginError):
        install_plugin(make_zip({"a.txt": "new"}), "demo.zip", str(tmp_path))
    assert read_plugin_file(str(tmp_path), "demo", "a.txt") == "old"
    assert [plugin["name"] for plugin in list_plugins(str(tmp_path))] == ["demo"]
