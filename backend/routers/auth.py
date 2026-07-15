"""Authentication endpoints for the admin panel."""
from fastapi import APIRouter, Request, Response
from fastapi.exceptions import HTTPException

from auth import (
    ADMIN_PASSWORD,
    ADMIN_USERNAME,
    clear_admin_cookie,
    get_current_admin,
    set_admin_cookie,
    verify_admin_credentials,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login")
def login(payload: dict, response: Response):
    """Authenticate an admin and create a session cookie."""
    username = payload.get("username", "")
    password = payload.get("password", "")

    if not verify_admin_credentials(username, password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    set_admin_cookie(response, username)
    return {"ok": True, "message": "Logged in", "is_admin": True}


@router.get("/me")
def get_me(request: Request):
    """Return the current authenticated admin user."""
    username = get_current_admin(request)
    return {"ok": True, "is_admin": True, "username": username}


@router.post("/logout")
def logout(response: Response):
    """Clear the admin session cookie."""
    clear_admin_cookie(response)
    return {"ok": True, "message": "Logged out"}
