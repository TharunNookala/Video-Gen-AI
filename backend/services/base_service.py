from typing import Any, Dict, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from pydantic import BaseModel

class BaseService:
    def __init__(self, db: Session):
        self.db = db

    def get(self, id: int) -> Optional[BaseModel]:
        """Get a single record by ID"""
        raise NotImplementedError

    def create(self, obj_in: BaseModel) -> BaseModel:
        """Create a new record"""
        raise NotImplementedError

    def update(self, id: int, obj_in: BaseModel) -> BaseModel:
        """Update an existing record"""
        raise NotImplementedError

    def delete(self, id: int) -> None:
        """Delete a record"""
        raise NotImplementedError

    def list(self, skip: int = 0, limit: int = 100) -> list:
        """List records with pagination"""
        raise NotImplementedError

    def handle_exception(self, e: Exception, message: str) -> None:
        """Handle service exceptions"""
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=message
        )
