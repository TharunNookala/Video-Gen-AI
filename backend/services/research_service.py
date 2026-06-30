import asyncio
import logging
from datetime import datetime
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from services.scraper import ScraperService
from utils.prompt_loader import prompt_loader

logger = logging.getLogger(__name__)

class ResearchService:
    def __init__(self, db: Session):
        self.db = db
        self.scraper_service = ScraperService()
    
    async def start_research(self, project_id: int, research_method: str, 
                           research_urls: Optional[list] = None, 
                           manual_description: Optional[str] = None) -> Dict[str, Any]:
        """Start the research phase for a project"""
        try:
            # Update project status
            await self._update_project_status(project_id, "research_phase")
            await self._update_research_status(project_id, "in_progress")
            
            research_summary = ""
            
            if research_method == "web_scrape":
                research_summary = await self._web_scrape_research(project_id, research_urls)
            elif research_method == "youtube_urls":
                research_summary = await self._youtube_research(project_id, research_urls)
            elif research_method == "manual_description":
                research_summary = await self._manual_research(project_id, manual_description)
            else:
                raise ValueError(f"Unknown research method: {research_method}")
            
            # Update project with research results
            await self._update_project_field(project_id, "research_summary", research_summary)
            await self._update_research_status(project_id, "completed")
            
            return {
                "status": "research_completed",
                "project_id": project_id,
                "research_summary": research_summary
            }
            
        except Exception as e:
            logger.error(f"Research failed for project {project_id}: {str(e)}")
            await self._update_research_status(project_id, "failed")
            await self._update_project_error(project_id, str(e))
            raise
    
    async def _web_scrape_research(self, project_id: int, urls: list) -> str:
        """Perform web scraping research"""
        project = await self._get_project(project_id)
        topic = project.topic
        
        all_content = []
        
        for url in urls:
            try:
                result = await self.scraper_service.crawl_url(url)
                all_content.append(result.get('text', ''))
            except Exception as e:
                logger.warning(f"Failed to scrape {url}: {str(e)}")
        
        # Combine all content and summarize
        combined_content = " ".join(all_content)
        
        # Use AI to summarize the content
        prompt = prompt_loader.get_prompt("ContentAgent", "script_generation.research_prompt", 
                                        topic=topic)
        
        # For now, return a simple summary (you can integrate with AI here)
        summary = f"Research summary for '{topic}' based on {len(urls)} sources. "
        summary += f"Found {len(combined_content.split())} words of content."
        
        return summary
    
    async def _youtube_research(self, project_id: int, urls: list) -> str:
        """Perform YouTube video research"""
        project = await self._get_project(project_id)
        topic = project.topic
        
        all_content = []
        
        for url in urls:
            try:
                # Extract video ID and get transcript/description
                result = await self.scraper_service.crawl_url(url)
                all_content.append(result.get('text', ''))
            except Exception as e:
                logger.warning(f"Failed to process YouTube URL {url}: {str(e)}")
        
        # Combine and summarize
        combined_content = " ".join(all_content)
        
        summary = f"YouTube research summary for '{topic}' based on {len(urls)} videos. "
        summary += f"Analyzed {len(combined_content.split())} words of content."
        
        return summary
    
    async def _manual_research(self, project_id: int, description: str) -> str:
        """Process manual description input"""
        project = await self._get_project(project_id)
        topic = project.topic
        
        summary = f"Manual research for '{topic}': {description}"
        return summary
    
    async def _update_research_status(self, project_id: int, status: str):
        """Update research status"""
        from models.project import Project
        
        project = self.db.query(Project).filter(Project.id == project_id).first()
        if project:
            project.research_status = status
            
            if status == "in_progress":
                project.research_started_at = datetime.utcnow()
            elif status in ["completed", "failed"]:
                project.research_completed_at = datetime.utcnow()
            
            self.db.commit()
    
    async def _update_project_status(self, project_id: int, status: str):
        """Update overall project status"""
        await self._update_project_field(project_id, "status", status)
    
    async def _update_project_field(self, project_id: int, field: str, value: Any):
        """Update a specific project field"""
        from models.project import Project
        
        project = self.db.query(Project).filter(Project.id == project_id).first()
        if project and hasattr(project, field):
            setattr(project, field, value)
            project.updated_at = datetime.utcnow()
            self.db.commit()
    
    async def _update_project_error(self, project_id: int, error: str):
        """Update project error field"""
        error_data = {"message": error, "timestamp": datetime.utcnow().isoformat()}
        await self._update_project_field(project_id, "error", error_data)
    
    async def _get_project(self, project_id: int):
        """Get project from database"""
        from models.project import Project
        return self.db.query(Project).filter(Project.id == project_id).first() 