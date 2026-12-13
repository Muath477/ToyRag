import hashlib
import hmac
import secrets

SALT_SIZE = 16


def make_hash(password, salt):
    return hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1).hex()


def hash_password(password):
    salt = secrets.token_bytes(SALT_SIZE)
    return f"{salt.hex()}:{make_hash(password, salt)}"


def password_matches(password, saved_hash):
    if not saved_hash or ":" not in saved_hash:
        return False
    salt_text, hash_text = saved_hash.split(":", 1)
    return hmac.compare_digest(make_hash(password, bytes.fromhex(salt_text)), hash_text)
