from fastapi import HTTPException, status
from google.oauth2 import id_token
from google.auth.transport import requests
from typing import Optional, List
from sqlalchemy.orm import Session
from backend.services.base_service import BaseService
from backend.models.user import User
from backend.schemas.auth import UserCreate
from backend.config.config import get_settings
from datetime import datetime, timedelta
from jose import JWTError, jwt
import logging

# Set up logging
logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)

settings = get_settings()  # Get settings once at module level

logger.debug(f"Loaded settings: GOOGLE_CLIENT_ID={settings.GOOGLE_CLIENT_ID}")

class AuthService(BaseService):
    def __init__(self, db: Session):
        super().__init__(db)
        self.settings = settings
        logger.debug(f"AuthService initialized with GOOGLE_CLIENT_ID={self.settings.GOOGLE_CLIENT_ID}")

    def verify_google_token(self, token: str) -> dict:
        logger.debug(f"Verifying Google token: {token[:20]}...")  # Log only first 20 chars for security
        logger.debug(f"Using GOOGLE_CLIENT_ID: {self.settings.GOOGLE_CLIENT_ID[:20] if self.settings.GOOGLE_CLIENT_ID else 'NOT SET'}...")
        
        try:
            # Add clock skew tolerance to handle time synchronization issues
            logger.debug("Starting token verification with 5-minute clock skew tolerance...")
            idinfo = id_token.verify_oauth2_token(
                token,
                requests.Request(),
                self.settings.GOOGLE_CLIENT_ID,
                clock_skew_in_seconds=300  # Allow 5 minutes of clock skew
            )
            logger.debug(f"Token verification successful. User info: {idinfo}")
            return idinfo
        except ValueError as e:
            error_msg = str(e)
            logger.error(f"Google token verification failed: {error_msg}")
            
            # Handle specific clock-related errors
            if "Token used too early" in error_msg or "Token used too late" in error_msg:
                logger.error(f"Clock synchronization issue detected: {error_msg}")
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Token timestamp error. Please check your system clock and try again."
                )
            
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Invalid Google token: {error_msg}"
            )
        except Exception as e:
            logger.error(f"Unexpected error during token verification: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=str(e)
            )

    def create_or_update_user(self, idinfo: dict) -> User:
        """Create or update user from Google ID token info"""
        try:
            user_id = idinfo["sub"]
            email = idinfo["email"]
            name = idinfo.get("name", "")
            picture = idinfo.get("picture", "")

            # Check if user exists
            user = self.db.query(User).filter(User.google_id == user_id).first()
            
            if user:
                # Update existing user
                user.email = email
                user.name = name
                user.updated_at = datetime.utcnow()
                logger.debug(f"Updated existing user: {user.id}")
            else:
                # Create new user
                user = User(
                    google_id=user_id,
                    email=email,
                    name=name,
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow()
                )
                self.db.add(user)
                logger.debug(f"Created new user: {user.id}")

            self.db.commit()
            self.db.refresh(user)
            return user

        except Exception as e:
            self.db.rollback()
            logger.error(f"Error creating/updating user: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create/update user"
            )

    def create_access_token(self, data: dict) -> str:
        """Create JWT access token"""
        try:
            to_encode = data.copy()
            expire = datetime.utcnow() + timedelta(minutes=30)  # 30 minutes
            to_encode.update({"exp": expire})
            
            # Use a simple secret for now - should be in settings
            secret_key = "your-secret-key-here"  # TODO: Move to settings
            algorithm = "HS256"
            
            encoded_jwt = jwt.encode(to_encode, secret_key, algorithm=algorithm)
            return encoded_jwt
            
        except Exception as e:
            logger.error(f"Error creating access token: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create access token"
            )

    def create_user(self, user_data: UserCreate) -> User:
        """Create a new user"""
        try:
            user = User(
                email=user_data.email,
                name=user_data.name,
                google_id=user_data.user_id,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            self.db.add(user)
            self.db.commit()
            self.db.refresh(user)
            return user
        except Exception as e:
            self.db.rollback()
            logger.error(f"Error creating user: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create user"
            )

    def get_user(self, user_id: str) -> Optional[User]:
        """Get user by ID"""
        try:
            return self.db.query(User).filter(User.google_id == user_id).first()
        except Exception as e:
            logger.error(f"Error getting user: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to get user"
            )

    def update_user(self, user_id: str, user_data: UserCreate) -> Optional[User]:
        """Update user"""
        try:
            user = self.get_user(user_id)
            if not user:
                return None
            
            user.email = user_data.email
            user.name = user_data.name
            user.updated_at = datetime.utcnow()
            
            self.db.commit()
            self.db.refresh(user)
            return user
        except Exception as e:
            self.db.rollback()
            logger.error(f"Error updating user: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update user"
            )

    def delete_user(self, user_id: str) -> None:
        """Delete user"""
        try:
            user = self.get_user(user_id)
            if user:
                self.db.delete(user)
                self.db.commit()
        except Exception as e:
            self.db.rollback()
            logger.error(f"Error deleting user: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete user"
            )

    def list_users(self, skip: int = 0, limit: int = 100) -> List[User]:
        """List users with pagination"""
        try:
            return self.db.query(User).offset(skip).limit(limit).all()
        except Exception as e:
            logger.error(f"Error listing users: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to list users"
            )