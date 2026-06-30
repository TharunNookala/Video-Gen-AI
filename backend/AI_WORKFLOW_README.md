# AI Workflow System

## Overview

The VideoAI backend now includes a sophisticated AI workflow system that automatically triggers AI agents after project creation. The system processes projects in parallel, tracks individual step statuses, and uses YAML-based prompt configurations for consistent, high-quality output.

## Features

### 🚀 Automatic AI Workflow Triggering
- AI agents are automatically triggered after project creation
- Parallel processing for faster completion
- Web crawling integration for research
- Status tracking for each step

### 📋 YAML Prompt Configuration
- Three YAML files for different agent types
- Standardized prompts with quality requirements
- HD image generation standards
- Error handling and fallback messages

### 🎯 Status Tracking System
- Individual step status tracking
- Progress badges for UI integration
- Timestamp tracking for each step
- Error handling and recovery

## Architecture

### Core Components

1. **AIWorkflowOrchestrator** (`services/ai_workflow.py`)
   - Manages parallel AI agent execution
   - Handles step dependencies
   - Updates project status in real-time

2. **PromptLoader** (`utils/prompt_loader.py`)
   - Loads YAML prompt configurations
   - Handles variable substitution
   - Manages quality standards

3. **YAML Configuration Files** (`prompts/`)
   - `content_agent.yaml` - Script and content generation
   - `audio_agent.yaml` - Audio and narration generation
   - `video_creator.yaml` - Video creation and publishing

### Workflow Steps

1. **Topic Research** (Parallel)
   - Web crawling for research
   - Content summarization
   - Context gathering

2. **Script Generation** (Parallel)
   - Professional script writing
   - Structured content
   - Engaging narrative

3. **Audio Generation** (Parallel)
   - Natural narration
   - Background music
   - Sound effects

4. **Image Generation** (Dependent)
   - HD image prompts
   - Professional aesthetics
   - No artistic filters

5. **Caption Generation** (Dependent)
   - Video captions
   - Timing synchronization
   - Readable formatting

6. **Video Stitching** (Final)
   - Asset compilation
   - Professional editing
   - Quality output

7. **YouTube Publishing** (Optional)
   - Title generation
   - Description creation
   - Tag optimization

## API Endpoints

### Project Status Endpoint
```http
GET /api/v1/projects/{project_id}/status
```

**Response:**
```json
{
  "id": 1,
  "topic": "The Future of AI",
  "status": "ai_workflow_started",
  "progress": 45,
  "current_step": "script_generation",
  "step_statuses": {
    "topic_research": {
      "status": "completed",
      "started_at": "2024-01-15T10:30:00Z",
      "completed_at": "2024-01-15T10:32:00Z"
    },
    "script_generation": {
      "status": "in_progress",
      "started_at": "2024-01-15T10:30:00Z",
      "completed_at": null
    },
    "audio_generation": {
      "status": "completed",
      "started_at": "2024-01-15T10:30:00Z",
      "completed_at": "2024-01-15T10:35:00Z"
    }
  }
}
```

## YAML Configuration

### Content Agent (`prompts/content_agent.yaml`)
- Script generation with research context
- Image prompt generation (HD only)
- Caption generation for videos
- Professional writing standards

### Audio Agent (`prompts/audio_agent.yaml`)
- Natural narration generation
- Background music specifications
- Sound effects requirements
- Audio processing standards

### Video Creator (`prompts/video_creator.yaml`)
- Video stitching specifications
- Image quality standards
- YouTube publishing prompts
- Progress tracking steps

## Quality Standards

### Image Generation
- **Required**: 1920x1080 resolution minimum
- **Style**: Photorealistic only
- **Forbidden**: Oil paintings, watercolors, cartoons, abstract art
- **Aesthetics**: Clean, modern, professional

### Audio Generation
- **Format**: MP3, 320kbps, 44.1kHz
- **Voice**: Professional, clear, engaging
- **Pace**: 150-160 words per minute
- **Quality**: Noise reduction, normalization

### Video Output
- **Resolution**: 1920x1080 (Full HD)
- **Frame Rate**: 30fps
- **Codec**: H.264
- **Bitrate**: 8-10 Mbps

## Usage

### Creating a Project
```python
from backend.services.project_service import ProjectService
from backend.schemas.project import ProjectCreate

# Create project (AI workflow starts automatically)
project_data = ProjectCreate(
    user_id="user_123",
    topic="The Future of Artificial Intelligence",
    status="created"
)

project_service = ProjectService(db)
project = project_service.create_project(project_data)
```

### Monitoring Progress
```python
# Get detailed status
status = project_service.get_project_status(project.id)

# Check individual steps
for step, step_data in status['step_statuses'].items():
    print(f"{step}: {step_data['status']}")
```

## UI Integration

### Status Badges
The system provides status badges for UI integration:

- **Pending** - Step not started
- **In Progress** - Step currently running
- **Completed** - Step finished successfully
- **Failed** - Step encountered an error

### Progress Tracking
- Overall progress percentage
- Current active step
- Individual step timestamps
- Error messages and recovery

## Error Handling

### Graceful Degradation
- Failed steps don't stop the entire workflow
- Fallback content generation
- Error logging and monitoring
- User notification system

### Recovery Mechanisms
- Automatic retry for transient failures
- Alternative content sources
- Default asset generation
- Manual intervention options

## Monitoring

### AI Interaction Tracking
- All AI interactions are monitored
- Performance metrics collection
- Error rate tracking
- Usage analytics

### Database Updates
- Real-time status updates
- Timestamp tracking
- Error logging
- Progress persistence

## Testing

Run the test script to verify the system:
```bash
python test_workflow.py
```

This will:
1. Create a test project
2. Trigger the AI workflow
3. Monitor status updates
4. Display step progress

## Dependencies

### New Dependencies
- `PyYAML==6.0.1` - YAML configuration loading
- `asyncio` - Parallel processing
- `aiohttp` - Async HTTP requests

### Updated Components
- Project model with status tracking
- Project service with workflow triggering
- API routes with status endpoints
- Database schema with new columns

## Future Enhancements

### Planned Features
- Real-time WebSocket updates
- Advanced error recovery
- Custom prompt templates
- Performance optimization
- Multi-language support

### Scalability
- Queue-based processing
- Distributed workflow execution
- Load balancing
- Caching strategies 