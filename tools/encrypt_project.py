"""Encrypt a self-contained HTML deliverable for the Client Portal.

Usage:  python tools/encrypt_project.py <project-id> <path/to/page.html> [password]

Writes projects/<project-id>.json (safe to commit). Never commit the plaintext
HTML; keep it in the git-ignored private/ folder. If no password is given, a
strong random one is generated and printed - send it to the client separately.
"""
import base64, json, os, secrets, sys
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ITER = 250_000


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    pid, src = sys.argv[1].lower(), sys.argv[2]
    password = sys.argv[3] if len(sys.argv) > 3 else secrets.token_urlsafe(12)
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(password.encode())
    with open(src, "rb") as f:
        data = AESGCM(key).encrypt(iv, f.read(), None)
    out = os.path.join(os.path.dirname(__file__), "..", "projects", pid + ".json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    b = lambda x: base64.b64encode(x).decode()
    with open(out, "w") as f:
        json.dump({"iter": ITER, "salt": b(salt), "iv": b(iv), "data": b(data)}, f)
    print(f"Project ID: {pid}\nPassword:   {password}\nWrote {os.path.normpath(out)}")


main()
