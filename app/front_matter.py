import yaml

FENCE = "---"


def find_closing_fence(lines):
    for line_number in range(1, len(lines)):
        if lines[line_number].rstrip() == FENCE:
            return line_number
    return None


def split_front_matter(text):
    lines = text.splitlines()
    if not lines or lines[0].rstrip() != FENCE:
        return None
    closing_line = find_closing_fence(lines)
    if closing_line is None:
        return None
    header = "\n".join(lines[1:closing_line])
    try:
        details = yaml.safe_load(header) or {}
    except yaml.YAMLError:
        return None
    if not isinstance(details, dict):
        return None
    body = "\n".join(lines[closing_line + 1:])
    return details, body.strip()
