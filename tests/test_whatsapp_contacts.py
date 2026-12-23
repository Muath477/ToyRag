import asyncio

from app.whatsapp_contacts import find_contacts
from tests.fake_people import person, use_people


def find_numbers(name):
    return [contact["number"] for contact in asyncio.run(find_contacts(name))]


def test_exact_name_wins_over_partial_ones(monkeypatch):
    use_people(monkeypatch, [person("1", "علي المدير")], [person("2", "علي")])
    assert find_numbers("علي") == ["2"]
    six = [person(str(number), f"محمد {number}") for number in range(5)] + [person("9", "محمد")]
    use_people(monkeypatch, six)
    assert find_numbers("محمد") == ["9"]


def test_same_names_and_partial_names_stay_a_choice(monkeypatch):
    use_people(monkeypatch, [person("1", "محمد"), person("2", "محمد"), person("3", "محمد سعد")])
    assert find_numbers("محمد") == ["1", "2"]
    assert len(find_numbers("محم")) == 3
