from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from google.oauth2 import id_token
from google.auth.transport import requests
from typing import Optional
from sqlalchemy.orm import Session
from backend.config.config import get_settings
from backend.services.auth_service import AuthService
from backend.models.user import User
from backend.schemas.auth import LoginResponse, Token
from backend.db.database import get_db
from pydantic import BaseModel
import logging

# Set up logging
logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)

# Create a schema for the login request
class LoginRequest(BaseModel):
    token: str

settings = get_settings()
router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def get_auth_service(db: Session = Depends(get_db)):
    logger.debug("Creating AuthService instance")
    return AuthService(db)

@router.post("/login", response_model=LoginResponse)
def login(
    request: LoginRequest,
    auth_service: AuthService = Depends(get_auth_service)
):
    logger.debug(f"Login request received with token: {request.token[:20]}...")
    try:
        # Verify Google ID token
        logger.debug("Starting token verification...")
        idinfo = auth_service.verify_google_token(request.token)
        logger.debug(f"Token verification successful. User info: {idinfo}")

        # Get user info
        user_id = idinfo["sub"]
        email = idinfo["email"]
        name = idinfo.get("name", "")
        picture = idinfo.get("picture", "")
        logger.debug(f"User info extracted: id={user_id}, email={email}, name={name}")

        # Create or get user
        logger.debug("Creating/updating user...")
        user = auth_service.create_or_update_user(idinfo)
        logger.debug(f"User created/updated: {user}")

        # Create JWT token
        logger.debug("Creating JWT token...")
        access_token = auth_service.create_access_token(
            data={"sub": user_id}
        )
        logger.debug(f"JWT token created: {access_token[:20]}...")

        return LoginResponse(
            access_token=access_token,
            token_type="bearer",
            user=user
        )

    except ValueError as e:
        logger.error(f"Token verification failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {str(e)}"
        )

    except Exception as e:
        logger.error(f"Login error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
