from sqlalchemy.orm import Session
from models.user import User
from schemas.user import UserCreate
from typing import List

class UserService:
    def create_user(self, db: Session, user: UserCreate) -> User:
        db_user = User(
            email=user.email,
            username=user.username,
            hashed_password=user.password  # In production, hash the password
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user

    def get_users(self, db: Session) -> List[User]:
        return db.query(User).all()
