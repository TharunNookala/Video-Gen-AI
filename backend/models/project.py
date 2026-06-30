from sqlalchemy import Column, Integer, String, DateTime, Text, JSON
from sqlalchemy.sql import func
from db.database import Base

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String)
    topic = Column(String)
    status = Column(String, default="research_phase")  # research_phase, ai_generation, completed, failed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Research Phase Data
    research_method = Column(String)  # web_scrape, youtube_urls, manual_description
    research_urls = Column(JSON)  # List of URLs to scrape
    manual_description = Column(Text)  # Manual input description
    research_summary = Column(Text)  # Generated research summary
    research_status = Column(String, default="pending")  # pending, in_progress, completed, failed
    research_started_at = Column(DateTime(timezone=True))
    research_completed_at = Column(DateTime(timezone=True))
    
    # AI Generation Phase Data
    script = Column(Text)
    narration = Column(Text)
    images = Column(JSON)  # List of image URLs/prompts
    captions = Column(JSON)
    video_url = Column(String)
    youtube_url = Column(String)
    
    # AI Generation Status Tracking
    script_generation_status = Column(String, default="pending")  # pending, in_progress, completed, failed
    audio_generation_status = Column(String, default="pending")
    image_generation_status = Column(String, default="pending")
    caption_generation_status = Column(String, default="pending")
    video_stitching_status = Column(String, default="pending")
    youtube_publishing_status = Column(String, default="pending")
    
    # AI Generation Timestamps
    script_generation_started_at = Column(DateTime(timezone=True))
    audio_generation_started_at = Column(DateTime(timezone=True))
    image_generation_started_at = Column(DateTime(timezone=True))
    caption_generation_started_at = Column(DateTime(timezone=True))
    video_stitching_started_at = Column(DateTime(timezone=True))
    youtube_publishing_started_at = Column(DateTime(timezone=True))
    
    script_generation_completed_at = Column(DateTime(timezone=True))
    audio_generation_completed_at = Column(DateTime(timezone=True))
    image_generation_completed_at = Column(DateTime(timezone=True))
    caption_generation_completed_at = Column(DateTime(timezone=True))
    video_stitching_completed_at = Column(DateTime(timezone=True))
    youtube_publishing_completed_at = Column(DateTime(timezone=True))
    
    # Progress and Error Tracking
    current_step = Column(String)
    progress = Column(Integer, default=0)
    error = Column(JSON)
