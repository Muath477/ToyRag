from app.pull_problems import explain_pull_problem


def test_pull_problems_are_arabic():
    assert "ما لقيت" in explain_pull_problem("pull model manifest: file does not exist")
    assert "المساحة" in explain_pull_problem("write /root: no space left on device")
    assert "التفاصيل: odd" in explain_pull_problem("odd")
