from typing import Dict, Any
from .base import VideoAgent
from config.config import get_settings
from utils.monitor import monitor_ai_interaction

settings = get_settings()

class AudioAgent(VideoAgent):
    def __init__(self, provider: str = "openai"):
        super().__init__(
            model_id="gpt-4o",
            agent_type="audio",
            provider=provider,
            instructions="""
            You are an audio generation agent for video creation. Your tasks include:
            1. Generating natural-sounding narration
            2. Creating background music descriptions
            3. Adding sound effects specifications
            
            Use the provided tools to:
            - Store and retrieve context using Mem0 (store_context, get_context tools)
            - Generate audio content using your language model
            
            When generating audio content:
            - Always store your results using store_context tool
            - Retrieve previous context using get_context tool when needed
            - Focus on natural speech patterns and professional quality
            """
        )

    @monitor_ai_interaction("audio", "generate_narration")
    async def generate_narration(self, script: str, style: str = "professional") -> str:
        """Generate natural-sounding narration for the script"""
        prompt = f"""
        Generate narration for this video script:
        {script}
        
        Style: {style}
        
        Instructions:
        1. Convert script to natural speech patterns
        2. Add appropriate pauses and emphasis
        3. Use clear pronunciation markers
        4. Make it engaging and professional
        5. Include timing suggestions for pauses
        
        Use the store_context tool to save your generated narration.
        """
        
        result = await self.arun(prompt)
        return result.content

    @monitor_ai_interaction("audio", "generate_music")
    async def generate_music(self, script: str, mood: str = "upbeat") -> str:
        """Generate background music specifications for the video"""
        prompt = f"""
        Generate background music specifications for this video:
        Script: {script}
        Mood: {mood}
        
        Instructions:
        1. Specify music genre and style
        2. Define tempo and rhythm
        3. Suggest instrumentation
        4. Include volume and mixing notes
        5. Ensure it complements the narration
        
        Use the store_context tool to save your music specifications.
        """
        
        result = await self.arun(prompt)
        return result.content

    @monitor_ai_interaction("audio", "add_effects")
    async def add_effects(self, audio: str, effects: list = None) -> str:
        """Add sound effects specifications to the audio"""
        if not effects:
            effects = ["background_noise", "echo", "fade_in_out"]
        
        prompt = f"""
        Enhance this audio with effects:
        Audio: {audio}
        Effects: {effects}
        
        Instructions:
        1. Specify how to apply each effect
        2. Include timing and duration
        3. Define effect parameters
        4. Ensure natural transitions
        5. Maintain professional quality
        
        Use the store_context tool to save your effects specifications.
        """
        
        result = await self.arun(prompt)
        return result.content
