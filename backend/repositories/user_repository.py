from sqlalchemy.orm import Session
from models.user import User
from typing import List

class UserRepository:
    def create_user(self, db: Session, user_data: dict) -> User:
        db_user = User(**user_data)
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user

    def get_users(self, db: Session) -> List[User]:
        return db.query(User).all()

    def get_user_by_email(self, db: Session, email: str) -> User:
        return db.query(User).filter(User.email == email).first()
