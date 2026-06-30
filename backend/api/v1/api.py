from fastapi import APIRouter
from .routes import auth, projects, youtube, users

router = APIRouter()

# Include all route modules
router.include_router(auth.router, prefix="/auth", tags=["auth"])
router.include_router(projects.router, prefix="/projects", tags=["projects"])
router.include_router(youtube.router, prefix="/youtube", tags=["youtube"])
router.include_router(users.router, prefix="/users", tags=["users"])

@router.get("/health")
async def health_check():
    return {"status": "healthy"}

# Export the router
__all__ = ["router"]
