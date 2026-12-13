import json
import os

from app.laptop_models import billions_in_name

CATALOG_FILE = os.path.join(os.path.dirname(__file__), "local_catalog.json")


def make_size(model_name, size):
    tag = f"{model_name}:{size}"
    return {"tag": tag, "size": size, "billions": billions_in_name(tag)}


def read_local_catalog():
    with open(CATALOG_FILE, encoding="utf-8") as catalog_file:
        families = json.load(catalog_file)
    for family in families:
        family["sizes"] = [make_size(family["name"], size) for size in family["sizes"]]
    return families
