from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class ProjectBase(BaseModel):
    topic: str
    status: str = "research_phase"
    
    # Research Phase
    research_method: Optional[str] = None  # web_scrape, youtube_urls, manual_description
    research_urls: Optional[List[str]] = None
    manual_description: Optional[str] = None
    research_summary: Optional[str] = None
    research_status: Optional[str] = "pending"
    
    # AI Generation Phase
    script: Optional[str] = None
    narration: Optional[str] = None
    images: Optional[List[str]] = None
    captions: Optional[Dict] = None
    video_url: Optional[str] = None
    youtube_url: Optional[str] = None
    
    # Status Tracking
    current_step: Optional[str] = None
    progress: Optional[int] = 0
    error: Optional[Dict] = None

class ProjectCreate(ProjectBase):
    user_id: str = ""
    
    # Backward compatibility fields (from old UI) - these will be processed but not passed to DB
    sourceType: Optional[str] = None  # Maps to research_method
    sourceUrl: Optional[str] = None   # Maps to research_urls
    summary: Optional[str] = None     # Maps to research_summary
    
    def __init__(self, **data):
        # Handle backward compatibility
        if 'sourceType' in data:
            # Map old UI fields to new schema
            if data['sourceType'] == 'web-scraping':
                data['research_method'] = 'web_scrape'
            elif data['sourceType'] == 'youtube-urls':
                data['research_method'] = 'youtube_urls'
            elif data['sourceType'] == 'manual-description' or data['sourceType'] == 'manual-input':
                data['research_method'] = 'manual_description'
            
            # Remove old field
            del data['sourceType']
        
        if 'sourceUrl' in data and data['sourceUrl']:
            # If sourceUrl is provided and it's not a URL, treat it as manual description
            if not data['sourceUrl'].startswith(('http://', 'https://')):
                data['manual_description'] = data['sourceUrl']
                data['research_method'] = 'manual_description'
            else:
                data['research_urls'] = [data['sourceUrl']]
            del data['sourceUrl']
        
        if 'summary' in data:
            data['research_summary'] = data['summary']
            del data['summary']
        
        # Set default status if not provided
        if 'status' not in data or data['status'] == 'initialized':
            data['status'] = 'research_phase'
        
        # Set default current_step if not provided
        if 'current_step' not in data or data['current_step'] == 'topic_defined':
            data['current_step'] = 'research_pending'
        
        super().__init__(**data)
    
    def model_dump_for_db(self):
        """Return only the fields that exist in the database model"""
        data = self.model_dump()
        # Remove any fields that don't exist in the Project model
        db_fields = {
            'user_id', 'topic', 'status', 'research_method', 'research_urls', 
            'manual_description', 'research_summary', 'research_status',
            'script', 'narration', 'images', 'captions', 'video_url', 'youtube_url',
            'current_step', 'progress', 'error'
        }
        return {k: v for k, v in data.items() if k in db_fields}

class ProjectUpdate(ProjectBase):
    pass

class Project(ProjectBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    # Research timestamps
    research_started_at: Optional[datetime] = None
    research_completed_at: Optional[datetime] = None
    
    # AI Generation timestamps
    script_generation_started_at: Optional[datetime] = None
    audio_generation_started_at: Optional[datetime] = None
    image_generation_started_at: Optional[datetime] = None
    caption_generation_started_at: Optional[datetime] = None
    video_stitching_started_at: Optional[datetime] = None
    youtube_publishing_started_at: Optional[datetime] = None
    
    script_generation_completed_at: Optional[datetime] = None
    audio_generation_completed_at: Optional[datetime] = None
    image_generation_completed_at: Optional[datetime] = None
    caption_generation_completed_at: Optional[datetime] = None
    video_stitching_completed_at: Optional[datetime] = None
    youtube_publishing_completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ResearchInput(BaseModel):
    """Input for research phase"""
    research_method: str  # web_scrape, youtube_urls, manual_description
    research_urls: Optional[List[str]] = None
    manual_description: Optional[str] = None

class AIGenerationTrigger(BaseModel):
    """Trigger AI generation after research is complete"""
    project_id: int

class ImageBase(BaseModel):
    url: str
    prompt: str
    index: int
    selected: bool = False

class ImageCreate(ImageBase):
    pass

class Image(ImageBase):
    id: int
    created_at: datetime
    project_id: int

    class Config:
        from_attributes = True
