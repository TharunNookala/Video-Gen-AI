from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from models.project import Project
from schemas.project import ProjectCreate, ProjectUpdate

class ProjectRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, project_data: ProjectCreate) -> Project:
        """Create a new project"""
        # Use the filtered data that only contains database fields
        db_data = project_data.model_dump_for_db()
        project = Project(**db_data)
        self.db.add(project)
        self.db.commit()
        self.db.refresh(project)
        return project

    def get(self, project_id: int) -> Optional[Project]:
        """Get a project by ID"""
        return self.db.query(Project).filter(Project.id == project_id).first()

    def update(self, project_id: int, project_data: ProjectUpdate) -> Project:
        """Update a project"""
        project = self.get(project_id)
        if not project:
            return None
        
        for key, value in project_data.model_dump(exclude_unset=True).items():
            setattr(project, key, value)
        
        self.db.commit()
        self.db.refresh(project)
        return project

    def delete(self, project_id: int) -> bool:
        """Delete a project"""
        project = self.get(project_id)
        if not project:
            return False
        
        self.db.delete(project)
        self.db.commit()
        return True

    def list(self, skip: int = 0, limit: int = 100) -> List[Project]:
        """List projects with pagination"""
        return self.db.query(Project).offset(skip).limit(limit).all()

    def get_by_user(self, user_id: str, skip: int = 0, limit: int = 100) -> List[Project]:
        """Get projects by user ID"""
        return self.db.query(Project).filter(Project.user_id == user_id).offset(skip).limit(limit).all()
