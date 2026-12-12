import io
import zipfile

import pytest

from app.plugin_library import PluginError, list_plugin_files, list_plugins, read_plugin_file
from app.plugin_upload import install_plugin


def make_zip(files):
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as plugin_zip:
        for path, content in files.items():
            plugin_zip.writestr(path, content)
    return buffer.getvalue()


def test_install_plugin_and_list_it(tmp_path):
    plugin_json = '{"name": "project", "description": "Software workflow"}'
    zip_bytes = make_zip({".claude-plugin/plugin.json": plugin_json, "skills/a/SKILL.md": "x"})
    assert install_plugin(zip_bytes, "Project Plugin.zip", str(tmp_path)) == "project-plugin"
    assert list_plugins(str(tmp_path)) == [{"name": "project-plugin", "description": "Software workflow"}]


def test_plugin_files_and_content_can_be_read(tmp_path):
    install_plugin(make_zip({"skills/a/SKILL.md": "مرحبا"}), "demo.zip", str(tmp_path))
    assert list_plugin_files(str(tmp_path), "demo") == ["skills/a/SKILL.md"]
    assert read_plugin_file(str(tmp_path), "demo", "skills/a/SKILL.md") == "مرحبا"


def test_zip_with_parent_path_is_refused(tmp_path):
    with pytest.raises(PluginError):
        install_plugin(make_zip({"../evil.txt": "x"}), "evil.zip", str(tmp_path))
    assert list_plugins(str(tmp_path)) == []


def test_file_that_is_not_zip_is_refused(tmp_path):
    with pytest.raises(PluginError):
        install_plugin(b"not a zip", "notes.zip", str(tmp_path))


def test_reading_file_outside_plugin_is_refused(tmp_path):
    install_plugin(make_zip({"a.txt": "x"}), "demo.zip", str(tmp_path))
    (tmp_path / "secret.txt").write_text("secret")
    with pytest.raises(PluginError):
        read_plugin_file(str(tmp_path), "demo", "../secret.txt")


def test_binary_file_is_not_shown(tmp_path):
    install_plugin(make_zip({"logo.png": b"\xff\xd8\xff"}), "demo.zip", str(tmp_path))
    with pytest.raises(PluginError):
        read_plugin_file(str(tmp_path), "demo", "logo.png")


def test_broken_zip_keeps_old_plugin(tmp_path):
    install_plugin(make_zip({"a.txt": "old"}), "demo.zip", str(tmp_path))
    broken_zip = bytearray(make_zip({"a.txt": "new text that will break"}))
    broken_zip[40:44] = b"xxxx"
    with pytest.raises(PluginError):
        install_plugin(bytes(broken_zip), "demo.zip", str(tmp_path))
    assert read_plugin_file(str(tmp_path), "demo", "a.txt") == "old"
