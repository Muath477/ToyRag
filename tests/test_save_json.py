import json
import os
import stat
import threading

import pytest

from app import save_json as save_module
from app.engine_choice import read_engine, save_engine
from app.plugin_switch import read_turned_off, turn_plugin
from app.save_json import save_json


def fail_like_a_full_disk(old_path, new_path):
    raise OSError("No space left on device")


def test_saved_file_is_private_and_leaves_nothing_behind(tmp_path):
    keys_file = tmp_path / "new" / "keys.json"
    save_json(str(keys_file), {"الاسم": "قيمة"})
    assert json.loads(keys_file.read_text(encoding="utf-8")) == {"الاسم": "قيمة"}
    assert os.listdir(keys_file.parent) == ["keys.json"]
    if os.name != "nt":
        assert stat.S_IMODE(keys_file.stat().st_mode) == 0o600


def test_failed_save_keeps_the_old_file(tmp_path, monkeypatch):
    keys_file = tmp_path / "keys.json"
    save_json(str(keys_file), ["old"])
    monkeypatch.setattr(save_module.os, "replace", fail_like_a_full_disk)
    with pytest.raises(OSError):
        save_json(str(keys_file), ["new"])
    assert json.loads(keys_file.read_text(encoding="utf-8")) == ["old"]
    assert os.listdir(tmp_path) == ["keys.json"]


def test_half_emoji_keeps_the_old_file(tmp_path):
    keys_file = tmp_path / "keys.json"
    save_json(str(keys_file), ["old"])
    with pytest.raises(ValueError):
        save_json(str(keys_file), ["\ud83d"])
    assert json.loads(keys_file.read_text(encoding="utf-8")) == ["old"]


def test_failed_engine_save_keeps_the_old_choice(monkeypatch):
    save_engine("hermes")
    monkeypatch.setattr(save_module.os, "replace", fail_like_a_full_disk)
    with pytest.raises(OSError):
        save_engine("goose")
    assert read_engine() == "hermes"


def test_plugins_switched_off_together_are_all_kept(tmp_path):
    names = [f"kit-{number}" for number in range(12)]
    switches = [threading.Thread(target=turn_plugin, args=(str(tmp_path), name, False)) for name in names]
    for switch in switches:
        switch.start()
    for switch in switches:
        switch.join()
    assert sorted(read_turned_off(str(tmp_path))) == sorted(names)
