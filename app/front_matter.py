import yaml


def split_front_matter(text):
    parts = text.split("---", 2)
    if not text.startswith("---") or len(parts) < 3:
        return None
    try:
        details = yaml.safe_load(parts[1]) or {}
    except yaml.YAMLError:
        return None
    if not isinstance(details, dict):
        return None
    return details, parts[2].strip()
