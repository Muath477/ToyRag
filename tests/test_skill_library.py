from app.skill_library import add_skill_to_prompt, list_skills, load_skill_instructions


def write_skill(folder, name, description, body):
    skill_folder = folder / name
    skill_folder.mkdir()
    text = f"---\nname: {name}\ndescription: {description}\n---\n\n{body}\n"
    (skill_folder / "SKILL.md").write_text(text, encoding="utf-8")


def test_list_skills_reads_name_and_description(tmp_path):
    write_skill(tmp_path, "poster", "Make a poster", "Use big headlines.")
    assert list_skills(str(tmp_path), str(tmp_path / 'no-plugins')) == [{"name": "poster", "description": "Make a poster"}]


def test_folder_without_skill_file_is_skipped(tmp_path):
    (tmp_path / "empty").mkdir()
    assert list_skills(str(tmp_path), str(tmp_path / 'no-plugins')) == []


def test_missing_skills_folder_gives_no_skills(tmp_path):
    assert list_skills(str(tmp_path / "missing"), str(tmp_path / 'no-plugins')) == []


def test_skill_file_without_frontmatter_is_skipped(tmp_path):
    skill_folder = tmp_path / "broken"
    skill_folder.mkdir()
    (skill_folder / "SKILL.md").write_text("no frontmatter here", encoding="utf-8")
    assert list_skills(str(tmp_path), str(tmp_path / 'no-plugins')) == []


def test_load_skill_instructions_returns_body(tmp_path):
    write_skill(tmp_path, "poster", "Make a poster", "Use big headlines.")
    assert load_skill_instructions(str(tmp_path), str(tmp_path / "no-plugins"), "poster") == "Use big headlines."


def test_unknown_skill_returns_none(tmp_path):
    write_skill(tmp_path, "poster", "Make a poster", "Use big headlines.")
    assert load_skill_instructions(str(tmp_path), str(tmp_path / "no-plugins"), "../poster") is None


def test_prompt_with_skill_keeps_user_text_last():
    prompt = add_skill_to_prompt("poster", "Use big headlines.", "سوّ بوستر")
    assert "Use big headlines." in prompt
    assert prompt.endswith("سوّ بوستر")


def test_plugin_skills_get_plugin_name_first(tmp_path):
    plugins_folder = tmp_path / "plugins"
    skills_folder = plugins_folder / "project" / "skills"
    skills_folder.mkdir(parents=True)
    write_skill(skills_folder, "code-gate", "Check code", "Run the gate.")
    skills = list_skills(str(tmp_path / "no-skills"), str(plugins_folder))
    assert skills == [{"name": "project:code-gate", "description": "Check code"}]


def test_frontmatter_that_is_not_a_mapping_is_skipped(tmp_path):
    skill_folder = tmp_path / "odd"
    skill_folder.mkdir()
    (skill_folder / "SKILL.md").write_text("---\njust text\n---\nBody", encoding="utf-8")
    assert list_skills(str(tmp_path), str(tmp_path / "no-plugins")) == []
