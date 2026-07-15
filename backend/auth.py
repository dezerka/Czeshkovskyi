"""Simple admin authentication helpers using signed cookies."""
import hashlib
import hmac
import os
import time
from typing import Optional

from fastapi import HTTPException, Request

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")
SESSION_SECRET = os.getenv("SESSION_SECRET", "dev-secret-change-me")
COOKIE_NAME = "article_admin_session"


def verify_admin_credentials(username: str, password: str) -> bool:
    """Check whether provided credentials match the admin account."""
    return username == ADMIN_USERNAME and password == ADMIN_PASSWORD


def _sign_payload(payload: str) -> str:
    return hmac.new(SESSION_SECRET.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()


def create_session_value(username: str) -> str:
    """Create a signed session string for the provided username."""
    expires_at = int(time.time()) + 60 * 60 * 8
    payload = f"{username}:{expires_at}"
    return f"{payload}:{_sign_payload(payload)}"


def parse_session_value(session_value: str) -> Optional[str]:
    """Validate and decode a signed session cookie."""
    if not session_value:
        return None

    payload, signature = session_value.rsplit(":", 1)
    if hmac.compare_digest(signature, _sign_payload(payload)) is False:
        return None

    username, expires_at = payload.split(":", 1)
    if int(expires_at) < int(time.time()):
        return None

    return username


def set_admin_cookie(response, username: str) -> None:
    """Set an auth cookie on the response."""
    response.set_cookie(
        COOKIE_NAME,
        create_session_value(username),
        httponly=True,
        samesite="lax",
        secure=False,
    )


def clear_admin_cookie(response) -> None:
    """Remove the auth cookie from the response."""
    response.delete_cookie(COOKIE_NAME)


def get_current_admin(request: Request) -> str:
    """Require an authenticated admin session."""
    session_value = request.cookies.get(COOKIE_NAME)
    if not session_value:
        raise HTTPException(status_code=401, detail="Not authenticated")

    username = parse_session_value(session_value)
    if username != ADMIN_USERNAME:
        raise HTTPException(status_code=401, detail="Invalid session")

    return username
