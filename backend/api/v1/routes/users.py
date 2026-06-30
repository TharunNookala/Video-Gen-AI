from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.services.auth_service import AuthService
from backend.models.user import User
from backend.schemas.auth import UserCreate, User
from backend.config.config import get_settings
from backend.db.database import get_db

settings = get_settings()
router = APIRouter()

@router.post("/")
def create_user(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    """Create a new user"""
    auth_service = AuthService(db)
    return auth_service.create_user(user_data)

@router.get("/{user_id}")
def get_user(
    user_id: str,
    db: Session = Depends(get_db)
):
    """Get user by ID"""
    auth_service = AuthService(db)
    user = auth_service.get_user(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.put("/{user_id}")
def update_user(
    user_id: str,
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    """Update user"""
    auth_service = AuthService(db)
    user = auth_service.update_user(user_id, user_data)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.delete("/{user_id}")
def delete_user(
    user_id: str,
    db: Session = Depends(get_db)
):
    """Delete user"""
    auth_service = AuthService(db)
    auth_service.delete_user(user_id)
    return {"message": "User deleted successfully"}

@router.get("/")
def list_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """List all users"""
    auth_service = AuthService(db)
    return auth_service.list_users(skip, limit)
