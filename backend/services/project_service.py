import asyncio
import threading
from sqlalchemy.orm import Session
from repositories.project_repository import ProjectRepository
from schemas.project import ProjectCreate, ProjectUpdate, ResearchInput, AIGenerationTrigger
from models.project import Project
from services.research_service import ResearchService
from services.ai_workflow import AIWorkflowOrchestrator
from typing import Optional, List
from datetime import datetime

class ProjectService:
    def __init__(self, db: Session):
        self.db = db
        self.project_repo = ProjectRepository(db)
        self.research_service = ResearchService(db)
        self.ai_workflow = AIWorkflowOrchestrator(db)

    def create_project(self, project_data: ProjectCreate) -> Project:
        """Create a new project and automatically start research and script generation"""
        # Create the project with research phase status
        project = self.project_repo.create(project_data)
        
        # Start the workflow in a separate thread to avoid blocking
        thread = threading.Thread(target=self._run_workflow_in_thread, args=(project.id, project_data))
        thread.daemon = True
        thread.start()
        
        return project

    def _run_workflow_in_thread(self, project_id: int, project_data: ProjectCreate):
        """Run the workflow in a separate thread with its own event loop"""
        try:
            # Create a new event loop for this thread
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            
            # Run the async workflow
            loop.run_until_complete(self._auto_start_workflow(project_id, project_data))
            
        except Exception as e:
            print(f"❌ Workflow thread failed for project {project_id}: {str(e)}")
        finally:
            loop.close()

    async def _auto_start_workflow(self, project_id: int, project_data: ProjectCreate):
        """Automatically start research and script generation workflow"""
        try:
            print(f"🚀 Starting automatic workflow for project {project_id}")
            
            # Step 1: Start Research
            research_input = ResearchInput(
                research_method=project_data.research_method,
                research_urls=project_data.research_urls,
                manual_description=project_data.manual_description
            )
            
            print(f"📚 Starting research for project {project_id}")
            research_result = await self.start_research(project_id, research_input)
            
            if research_result.get('status') == 'research_completed':
                print(f"✅ Research completed for project {project_id}")
                
                # Step 2: Start AI Generation (Script Generation)
                print(f"🤖 Starting AI generation for project {project_id}")
                ai_result = await self.start_ai_generation(project_id)
                
                if ai_result.get('status') == 'ai_generation_started':
                    print(f"✅ AI generation started for project {project_id}")
                else:
                    print(f"❌ AI generation failed for project {project_id}")
            else:
                print(f"❌ Research failed for project {project_id}")
                
        except Exception as e:
            print(f"❌ Auto workflow failed for project {project_id}: {str(e)}")
            # Update project with error
            await self._update_project_error(project_id, str(e))

    async def _update_project_error(self, project_id: int, error: str):
        """Update project error field"""
        from datetime import datetime
        error_data = {"message": error, "timestamp": datetime.utcnow().isoformat()}
        project = self.get(project_id)
        if project:
            project.error = error_data
            project.updated_at = datetime.utcnow()
            self.db.commit()

    async def start_research(self, project_id: int, research_input: ResearchInput) -> dict:
        """Start research phase for a project"""
        try:
            result = await self.research_service.start_research(
                project_id=project_id,
                research_method=research_input.research_method,
                research_urls=research_input.research_urls,
                manual_description=research_input.manual_description
            )
            return result
        except Exception as e:
            print(f"Research failed for project {project_id}: {str(e)}")
            raise

    async def start_ai_generation(self, project_id: int) -> dict:
        """Start AI generation after research is complete"""
        try:
            # Verify research is complete
            project = self.get(project_id)
            if not project or project.research_status != "completed":
                raise ValueError("Research must be completed before starting AI generation")
            
            # Start AI generation
            result = await self.ai_workflow.start_ai_generation(project_id)
            return result
        except Exception as e:
            print(f"AI generation failed for project {project_id}: {str(e)}")
            raise

    def get(self, project_id: int) -> Optional[Project]:
        """Get a project by ID"""
        return self.project_repo.get(project_id)

    def update(self, project_id: int, project_data: ProjectUpdate) -> Project:
        """Update a project"""
        return self.project_repo.update(project_id, project_data)

    def delete(self, project_id: int) -> dict:
        """Delete a project"""
        # Check if project exists first
        project = self.get(project_id)
        if not project:
            raise ValueError(f"Project with ID {project_id} not found")
        
        # Delete the project
        self.project_repo.delete(project_id)
        return {"message": f"Project {project_id} deleted successfully"}

    def list(self, skip: int = 0, limit: int = 100) -> List[Project]:
        """List projects with pagination"""
        return self.project_repo.list(skip, limit)

    def get_by_user(self, user_id: str, skip: int = 0, limit: int = 100) -> List[Project]:
        """Get projects by user ID"""
        return self.project_repo.get_by_user(user_id, skip, limit)

    def get_project_status(self, project_id: int) -> dict:
        """Get detailed project status including all step statuses"""
        project = self.get(project_id)
        if not project:
            return None
        
        return {
            "id": project.id,
            "topic": project.topic,
            "status": project.status,
            "progress": project.progress,
            "current_step": project.current_step,
            "error": project.error,
            
            # Research Phase
            "research": {
                "method": project.research_method,
                "status": project.research_status,
                "summary": project.research_summary,
                "started_at": project.research_started_at,
                "completed_at": project.research_completed_at
            },
            
            # AI Generation Phase
            "ai_generation": {
                "script_generation": {
                    "status": project.script_generation_status,
                    "started_at": project.script_generation_started_at,
                    "completed_at": project.script_generation_completed_at
                },
                "audio_generation": {
                    "status": project.audio_generation_status,
                    "started_at": project.audio_generation_started_at,
                    "completed_at": project.audio_generation_completed_at
                },
                "image_generation": {
                    "status": project.image_generation_status,
                    "started_at": project.image_generation_started_at,
                    "completed_at": project.image_generation_completed_at
                },
                "caption_generation": {
                    "status": project.caption_generation_status,
                    "started_at": project.caption_generation_started_at,
                    "completed_at": project.caption_generation_completed_at
                },
                "video_stitching": {
                    "status": project.video_stitching_status,
                    "started_at": project.video_stitching_started_at,
                    "completed_at": project.video_stitching_completed_at
                },
                "youtube_publishing": {
                    "status": project.youtube_publishing_status,
                    "started_at": project.youtube_publishing_started_at,
                    "completed_at": project.youtube_publishing_completed_at
                }
            },
            
            # Generated Content
            "content": {
                "script": project.script,
                "narration": project.narration,
                "images": project.images,
                "captions": project.captions
            },
            
            "created_at": project.created_at,
            "updated_at": project.updated_at
        }
