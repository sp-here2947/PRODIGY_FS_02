from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_admin
from app.models import Admin
from app.schemas import AdminRead, LoginRequest, LoginResponse, MessageResponse
from app.security import create_access_token, verify_password, verify_password_for_missing_account

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
    admin = db.query(Admin).filter(Admin.email == payload.email).one_or_none()
    if admin is None:
        verify_password_for_missing_account(payload.password)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    access_token, expires_in = create_access_token(admin.id)
    return LoginResponse(
        access_token=access_token,
        expires_in=expires_in,
        admin=AdminRead.model_validate(admin),
    )


@router.post("/logout", response_model=MessageResponse)
def logout(_: Admin = Depends(get_current_admin)) -> MessageResponse:
    return MessageResponse(message="Logged out successfully")


@router.get("/me", response_model=AdminRead)
def me(admin: Admin = Depends(get_current_admin)) -> Admin:
    return admin
