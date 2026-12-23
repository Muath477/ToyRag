import re
import shlex
from urllib.parse import urlparse

LONGEST_ADDRESS = 500


class McpServerError(Exception):
    pass


def check_server_name(name):
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,40}", name):
        raise McpServerError("اكتب الاسم بحروف إنجليزية وأرقام و - و _ بدون مسافات، وبحد أقصى 40 حرف.")


def is_web_address(url):
    try:
        address = urlparse(url)
    except ValueError:
        return False
    return address.scheme in ("http", "https") and bool(address.hostname)


def check_server_details(name, url):
    check_server_name(name)
    if len(url) > LONGEST_ADDRESS or re.search(r"\s", url):
        raise McpServerError(f"الرابط فيه مسافة أو أطول من {LONGEST_ADDRESS} حرف. انسخه من جديد والصقه.")
    if not is_web_address(url):
        raise McpServerError("الرابط لازم يبدأ بـ http:// أو https://")


def split_command(command_line):
    try:
        parts = shlex.split(command_line)
    except ValueError:
        raise McpServerError("الأمر فيه علامة تنصيص مفتوحة. سكّرها وجرّب مرة ثانية.")
    if not parts or len(command_line) > LONGEST_ADDRESS:
        raise McpServerError(f"اكتب الأمر، وخله أقل من {LONGEST_ADDRESS} حرف.")
    return parts
