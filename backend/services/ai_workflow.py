import asyncio
import logging
from datetime import datetime
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from agents.content_agent import ContentAgent
from agents.audio_agent import AudioAgent
from agents.video_creator import VideoCreatorAgent
from services.scraper import ScraperService
from utils.prompt_loader import prompt_loader
from utils.monitor import monitor_ai_interaction
from models.project import Project

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AIWorkflowOrchestrator:
    def __init__(self, db: Session):
        self.db = db
        self.scraper_service = ScraperService()
        self.content_agent = ContentAgent()
        self.audio_agent = AudioAgent()
        self.video_agent = VideoCreatorAgent()
    
    async def start_ai_generation(self, project_id: int) -> Dict[str, Any]:
        """Start AI generation workflow for a project"""
        try:
            logger.info(f"🚀 Starting AI generation for project {project_id}")
            
            # Get project from database
            project = self.db.query(Project).filter(Project.id == project_id).first()
            if not project:
                raise ValueError(f"Project {project_id} not found")
            
            logger.info(f"📋 Project topic: {project.topic}")
            logger.info(f"📚 Research status: {project.research_status}")
            
            # Update project status
            project.status = "ai_generation"
            project.current_step = "script_generation"
            project.script_generation_status = "started"
            project.script_generation_started_at = datetime.utcnow()
            self.db.commit()
            
            # Step 1: Generate Script
            logger.info(f"📝 Starting script generation for project {project_id}")
            try:
                script = await self._generate_script(project_id, project.topic, project.research_summary)
                logger.info(f"✅ Script generated successfully for project {project_id}")
                
                # Update project with script
                project.script = script
                project.script_generation_status = "completed"
                project.script_generation_completed_at = datetime.utcnow()
                project.current_step = "audio_generation"
                project.audio_generation_status = "started"
                project.audio_generation_started_at = datetime.utcnow()
                self.db.commit()
                
            except Exception as e:
                logger.error(f"❌ Script generation failed for project {project_id}: {str(e)}")
                project.script_generation_status = "failed"
                project.error = {"message": f"Script generation failed: {str(e)}", "timestamp": datetime.utcnow().isoformat()}
                self.db.commit()
                raise
            
            # Step 2: Generate Audio
            logger.info(f"🎵 Starting audio generation for project {project_id}")
            try:
                narration = await self._generate_audio(project_id, script)
                logger.info(f"✅ Audio generated successfully for project {project_id}")
                
                # Update project with audio
                project.narration = narration
                project.audio_generation_status = "completed"
                project.audio_generation_completed_at = datetime.utcnow()
                project.current_step = "image_generation"
                project.image_generation_status = "started"
                project.image_generation_started_at = datetime.utcnow()
                self.db.commit()
                
            except Exception as e:
                logger.error(f"❌ Audio generation failed for project {project_id}: {str(e)}")
                project.audio_generation_status = "failed"
                project.error = {"message": f"Audio generation failed: {str(e)}", "timestamp": datetime.utcnow().isoformat()}
                self.db.commit()
                raise
            
            # Step 3: Generate Images (Mock for now)
            logger.info(f"🖼️ Starting image generation for project {project_id}")
            try:
                images = await self._generate_images(project_id, script)
                logger.info(f"✅ Images generated successfully for project {project_id}")
                
                # Update project with images
                project.images = images
                project.image_generation_status = "completed"
                project.image_generation_completed_at = datetime.utcnow()
                project.current_step = "caption_generation"
                project.caption_generation_status = "started"
                project.caption_generation_started_at = datetime.utcnow()
                self.db.commit()
                
            except Exception as e:
                logger.error(f"❌ Image generation failed for project {project_id}: {str(e)}")
                project.image_generation_status = "failed"
                project.error = {"message": f"Image generation failed: {str(e)}", "timestamp": datetime.utcnow().isoformat()}
                self.db.commit()
                raise
            
            # Step 4: Generate Captions
            logger.info(f"📝 Starting caption generation for project {project_id}")
            try:
                captions = await self._generate_captions(project_id, script)
                logger.info(f"✅ Captions generated successfully for project {project_id}")
                
                # Update project with captions
                project.captions = captions
                project.caption_generation_status = "completed"
                project.caption_generation_completed_at = datetime.utcnow()
                project.status = "completed"
                project.progress = 100
                self.db.commit()
                
            except Exception as e:
                logger.error(f"❌ Caption generation failed for project {project_id}: {str(e)}")
                project.caption_generation_status = "failed"
                project.error = {"message": f"Caption generation failed: {str(e)}", "timestamp": datetime.utcnow().isoformat()}
                self.db.commit()
                raise
            
            logger.info(f"🎉 AI generation completed successfully for project {project_id}")
            return {
                "status": "ai_generation_completed",
                "project_id": project_id,
                "script": script,
                "narration": narration,
                "images": images,
                "captions": captions
            }
            
        except Exception as e:
            logger.error(f"❌ AI generation workflow failed for project {project_id}: {str(e)}")
            # Update project with error
            project = self.db.query(Project).filter(Project.id == project_id).first()
            if project:
                project.status = "failed"
                project.error = {"message": f"AI generation failed: {str(e)}", "timestamp": datetime.utcnow().isoformat()}
                self.db.commit()
            
            return {
                "status": "ai_generation_failed",
                "project_id": project_id,
                "error": str(e)
            }

    async def _generate_script(self, project_id: int, topic: str, research: str = None) -> str:
        """Generate script using ContentAgent"""
        try:
            logger.info(f"🤖 ContentAgent: Starting script generation for topic: {topic}")
            logger.info(f"🤖 ContentAgent: Research data: {research[:100] if research else 'None'}...")
            
            script = await self.content_agent.generate_script(topic, {"research": research} if research else None)
            
            logger.info(f"🤖 ContentAgent: Script generated successfully, length: {len(script)}")
            return script
            
        except Exception as e:
            logger.error(f"🤖 ContentAgent: Script generation failed: {str(e)}")
            logger.error(f"🤖 ContentAgent: Error type: {type(e).__name__}")
            logger.error(f"🤖 ContentAgent: Error details: {e}")
            raise

    async def _generate_audio(self, project_id: int, script: str) -> str:
        """Generate audio using AudioAgent"""
        try:
            logger.info(f"🎵 AudioAgent: Starting audio generation for script length: {len(script)}")
            
            narration = await self.audio_agent.generate_narration(script, "professional")
            
            logger.info(f"🎵 AudioAgent: Audio generated successfully, length: {len(narration)}")
            return narration
            
        except Exception as e:
            logger.error(f"🎵 AudioAgent: Audio generation failed: {str(e)}")
            raise

    async def _generate_images(self, project_id: int, script: str) -> list:
        """Generate images (mock implementation)"""
        try:
            logger.info(f"🖼️ ImageAgent: Starting image generation for script length: {len(script)}")
            
            # Mock image generation
            images = [
                f"https://example.com/image1_{project_id}.jpg",
                f"https://example.com/image2_{project_id}.jpg",
                f"https://example.com/image3_{project_id}.jpg"
            ]
            
            logger.info(f"🖼️ ImageAgent: Images generated successfully: {len(images)} images")
            return images
            
        except Exception as e:
            logger.error(f"🖼️ ImageAgent: Image generation failed: {str(e)}")
            raise

    async def _generate_captions(self, project_id: int, script: str) -> dict:
        """Generate captions using ContentAgent"""
        try:
            logger.info(f"📝 ContentAgent: Starting caption generation for script length: {len(script)}")
            
            captions = await self.content_agent.generate_captions(script)
            
            logger.info(f"📝 ContentAgent: Captions generated successfully: {len(captions)} captions")
            return captions
            
        except Exception as e:
            logger.error(f"📝 ContentAgent: Caption generation failed: {str(e)}")
            raise
    
    async def _update_step_status(self, project_id: int, step: str, status: str):
        """Update individual step status"""
        project = self.db.query(Project).filter(Project.id == project_id).first()
        if project:
            status_field = f"{step}_status"
            started_field = f"{step}_started_at"
            completed_field = f"{step}_completed_at"
            
            if hasattr(project, status_field):
                setattr(project, status_field, status)
                
                if status == "in_progress" and hasattr(project, started_field):
                    setattr(project, started_field, datetime.utcnow())
                elif status in ["completed", "failed"] and hasattr(project, completed_field):
                    setattr(project, completed_field, datetime.utcnow())
                
                self.db.commit()
    
    async def _update_current_step(self, project_id: int, step: str):
        """Update current step"""
        await self._update_project_field(project_id, "current_step", step)
    
    async def _update_project_field(self, project_id: int, field: str, value: Any):
        """Update a specific project field"""
        project = self.db.query(Project).filter(Project.id == project_id).first()
        if project and hasattr(project, field):
            setattr(project, field, value)
            project.updated_at = datetime.utcnow()
            self.db.commit()
    
    async def _update_project_status(self, project_id: int, status: str):
        """Update overall project status"""
        await self._update_project_field(project_id, "status", status)
    
    async def _update_project_error(self, project_id: int, error: str):
        """Update project error field"""
        error_data = {"message": error, "timestamp": datetime.utcnow().isoformat()}
        await self._update_project_field(project_id, "error", error_data)
    
    async def _get_project(self, project_id: int):
        """Get project from database"""
        return self.db.query(Project).filter(Project.id == project_id).first() 