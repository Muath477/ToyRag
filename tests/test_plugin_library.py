import io
import os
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
    assert list_plugins(str(tmp_path)) == [{"name": "project-plugin", "description": "Software workflow", "turnedOn": True}]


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


def test_long_file_name_gives_short_plugin_name(tmp_path):
    plugin_name = install_plugin(make_zip({"a.txt": "x"}), "a" * 300 + ".zip", str(tmp_path))
    assert plugin_name == "a" * 64


def test_zip_with_missing_file_data_is_refused(tmp_path):
    zip_bytes = make_zip({"a.txt": "hello " * 2000})
    central_start = zip_bytes.find(b"PK\x01\x02")
    with pytest.raises(PluginError):
        install_plugin(zip_bytes[:40] + zip_bytes[central_start:], "demo.zip", str(tmp_path))


def test_plugin_json_with_bom_is_read(tmp_path):
    plugin_json = '\ufeff{"description": "Software workflow"}'.encode("utf-8")
    install_plugin(make_zip({".claude-plugin/plugin.json": plugin_json}), "demo.zip", str(tmp_path))
    assert list_plugins(str(tmp_path)) == [{"name": "demo", "description": "Software workflow", "turnedOn": True}]


def test_unfinished_upload_folder_is_not_listed(tmp_path):
    (tmp_path / ".uploading-demo").mkdir()
    assert list_plugins(str(tmp_path)) == []


@pytest.mark.skipif(os.name == "nt", reason="needs symlinks")
def test_linked_file_outside_plugin_is_not_read(tmp_path):
    install_plugin(make_zip({"a.txt": "x"}), "demo.zip", str(tmp_path))
    (tmp_path / "secret.txt").write_text("secret")
    os.symlink(tmp_path / "secret.txt", tmp_path / "demo" / "link.txt")
    with pytest.raises(PluginError):
        read_plugin_file(str(tmp_path), "demo", "link.txt")


def test_file_with_null_bytes_is_not_shown(tmp_path):
    install_plugin(make_zip({"tool.bin": b"\x00\x01\x02"}), "demo.zip", str(tmp_path))
    with pytest.raises(PluginError):
        read_plugin_file(str(tmp_path), "demo", "tool.bin")
