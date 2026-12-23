import yaml

FENCE = "---"
LONGEST_HEADER = 20_000


def find_closing_fence(lines):
    for line_number in range(1, len(lines)):
        if lines[line_number].rstrip() == FENCE:
            return line_number
    return None


def clean_entry(entry):
    if isinstance(entry, str):
        return entry.encode("utf-8", "replace").decode("utf-8")
    return entry


def keep_simple_details(details):
    simple_details = {}
    for field_name, value in details.items():
        if isinstance(value, list):
            entries = [entry for entry in value if not isinstance(entry, (list, tuple, dict, set))]
            simple_details[field_name] = [clean_entry(entry) for entry in entries]
        elif not isinstance(value, (tuple, dict, set)):
            simple_details[field_name] = clean_entry(value)
    return simple_details


def read_header(header):
    if len(header) > LONGEST_HEADER:
        return None
    try:
        details = yaml.safe_load(header) or {}
    except Exception:
        return None
    return keep_simple_details(details) if isinstance(details, dict) else None


def split_front_matter(text):
    lines = text.splitlines()
    if not lines or lines[0].rstrip() != FENCE:
        return None
    closing_line = find_closing_fence(lines)
    if closing_line is None:
        return None
    details = read_header("\n".join(lines[1:closing_line]))
    if details is None:
        return None
    body = "\n".join(lines[closing_line + 1:])
    return details, body.strip()
