import os
from typing import Dict, Any, Optional, List
from agno.agent import Agent
from agno.models.openai import OpenAIChat
from agno.storage.sqlite import SqliteStorage
from agno.tools import tool
from .tools import (
    TopicUnderstandingTool,
    ScriptGenerationTool,
    AudioGenerationTool,
    ImageGenerationTool,
    CaptioningTool,
    VideoStitchingTool,
    YouTubePublishingTool
)
from config.config import get_settings
from utils.monitor import monitor_ai_interaction

settings = get_settings()

class VideoCreatorAgent(Agent):
    def __init__(self):
        # Initialize tools
        self.topic_tool = TopicUnderstandingTool()
        self.script_tool = ScriptGenerationTool()
        self.audio_tool = AudioGenerationTool()
        self.image_tool = ImageGenerationTool()
        self.caption_tool = CaptioningTool()
        self.video_tool = VideoStitchingTool()
        self.youtube_tool = YouTubePublishingTool()

        # Create the LLM model with API key
        llm_model = OpenAIChat(
            id="gpt-4o",  # Use 'id' parameter as per Agno docs
            api_key=os.getenv("OPENAI_API_KEY")
        )

        super().__init__(
            model=llm_model,
            tools=[
                self.topic_tool,
                self.script_tool,
                self.audio_tool,
                self.image_tool,
                self.caption_tool,
                self.video_tool,
                self.youtube_tool
            ],
            storage=SqliteStorage(
                table_name="video_creator_sessions",
                db_file="videoai.db",
                auto_upgrade_schema=True
            ),
            description="You are a video creation orchestrator agent that coordinates the entire video production workflow",
            instructions="""
            You are a video creation orchestrator. Your role is to:
            1. Understand the project topic and requirements
            2. Generate a comprehensive video script
            3. Create audio narration
            4. Generate visual content
            5. Add captions and subtitles
            6. Stitch everything into a final video
            7. Optionally publish to YouTube
            
            Use the provided tools in sequence to complete the video creation process.
            Always store intermediate results and maintain context throughout the workflow.
            """,
            markdown=True,
            show_tool_calls=True,
            add_history_to_messages=True,
            num_history_runs=3
        )

    @monitor_ai_interaction("agent", "create_video")
    async def create_video(self, project_id: str, topic: str, url: str = None) -> Dict:
        """Main workflow to create a complete video"""
        try:
            prompt = f"""
            Create a complete video for project {project_id} with topic: {topic}
            
            {f"Additional URL: {url}" if url else ""}
            
            Instructions:
            1. Use the topic_understanding tool to research and understand the topic
            2. Use the script_generation tool to create a compelling video script
            3. Use the audio_generation tool to create narration
            4. Use the image_generation tool to create visual content
            5. Use the captioning tool to add captions
            6. Use the video_stitching tool to combine everything
            7. Optionally use the youtube_publishing tool to publish
            
            Complete the entire workflow and return a summary of all generated content.
            """
            
            result = await self.arun(prompt)
            return {"status": "completed", "content": result.content}
            
        except Exception as e:
            return {"status": "failed", "error": str(e)}

    @monitor_ai_interaction("agent", "update_step")
    async def update_step(self, project_id: str, step: str, data: Dict) -> Dict:
        """Update a specific step and continue workflow"""
        try:
            prompt = f"""
            Update step '{step}' for project {project_id} with data: {data}
            
            Continue the workflow from this step and complete any remaining tasks.
            """
            
            result = await self.arun(prompt)
            return {"status": "updated", "content": result.content}
            
        except Exception as e:
            return {"status": "failed", "error": str(e)}

    async def _continue_from_step(self, project_id: str, step: str) -> Dict:
        """Continue workflow from a specific step"""
        context = await self.get_memory(project_id) or {}
        
        # Determine next step based on current step
        steps = [
            "summary",
            "script",
            "narration",
            "images",
            "captions",
            "video_url",
            "youtube_url"
        ]
        
        current_index = steps.index(step)
        next_index = current_index + 1
        
        # Execute remaining steps
        while next_index < len(steps):
            step_name = steps[next_index]
            if not context.get(step_name):
                await getattr(self, f"_{step_name}_step")(project_id, context)
            next_index += 1
        
        return context

    async def _generate_image_prompts(self, script: str) -> List[str]:
        """Generate image prompts from script"""
        prompt = f"""Generate image prompts for this video script:
        {script}
        Format: List of descriptive prompts for each scene"""
        return await self.generate(prompt)

    async def _handle_error(self, project_id: str, error: str) -> None:
        """Handle errors and update memory"""
        context = await self.get_memory(project_id) or {}
        context["error"] = {
            "message": error,
            "timestamp": self._get_current_time()
        }
        await self.set_memory(project_id, context)

    def _get_current_time(self) -> str:
        """Get current timestamp"""
        from datetime import datetime
        return datetime.utcnow().isoformat()
