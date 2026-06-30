from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from services.project_service import ProjectService
from models.project import Project
from schemas.project import ProjectCreate, ProjectUpdate, ResearchInput, AIGenerationTrigger
from repositories.project_repository import ProjectRepository
from config.config import get_settings
from db.database import get_db
import traceback

settings = get_settings()
router = APIRouter()

@router.post("/")
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db)
):
    """Create a new project (research phase only)"""
    try:
        project_service = ProjectService(db)
        return project_service.create_project(project_data)
    except Exception as e:
        print(f"Error creating project: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.post("/{project_id}/research")
async def start_research(
    project_id: int,
    research_input: ResearchInput,
    db: Session = Depends(get_db)
):
    """Start research phase for a project"""
    try:
        project_service = ProjectService(db)
        result = await project_service.start_research(project_id, research_input)
        return result
    except Exception as e:
        print(f"Error starting research: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.post("/{project_id}/ai-generation")
async def start_ai_generation(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Start AI generation after research is complete"""
    try:
        project_service = ProjectService(db)
        result = await project_service.start_ai_generation(project_id)
        return result
    except Exception as e:
        print(f"Error starting AI generation: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/")
def list_projects(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """List all projects"""
    try:
        project_service = ProjectService(db)
        return project_service.list(skip, limit)
    except Exception as e:
        print(f"Error listing projects: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/user/{user_id}")
def get_user_projects(
    user_id: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get projects by user ID"""
    try:
        project_service = ProjectService(db)
        return project_service.get_by_user(user_id, skip, limit)
    except Exception as e:
        print(f"Error getting user projects: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/{project_id}")
def get_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Get a project by ID"""
    try:
        project_service = ProjectService(db)
        project = project_service.get(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return project
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting project: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/{project_id}/status")
def get_project_status(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Get detailed project status including all step statuses"""
    try:
        project_service = ProjectService(db)
        status_data = project_service.get_project_status(project_id)
        if not status_data:
            raise HTTPException(status_code=404, detail="Project not found")
        return status_data
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting project status: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.put("/{project_id}")
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db)
):
    """Update a project"""
    try:
        project_service = ProjectService(db)
        project = project_service.update(project_id, project_data)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return project
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating project: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.head("/{project_id}")
def check_project_exists(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Check if a project exists (returns 200 if exists, 404 if not)"""
    try:
        project_service = ProjectService(db)
        project = project_service.get(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return {"exists": True}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error checking project existence: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Delete a project"""
    try:
        project_service = ProjectService(db)
        result = project_service.delete(project_id)
        return result
    except ValueError as e:
        # Project not found
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        print(f"Error deleting project: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
