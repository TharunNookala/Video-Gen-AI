from typing import List
import random
import string
from config.config import get_settings

class LLMService:
    def __init__(self):
        self.settings = get_settings()

    async def generate_script(self, source: str) -> str:
        # Mock script generation
        return f"""
        Introduction to {source}
        
        1. Key point about {source}
        2. Another important aspect
        3. Conclusion
        """

class TTSService:
    def __init__(self):
        self.settings = get_settings()

    async def generate_audio(self, script: str, tone: str) -> str:
        # Mock audio generation
        return f"https://mock-audio.com/{tone}/{hash(script)}.mp3"

class ImageGenerationService:
    def __init__(self):
        self.settings = get_settings()

    async def generate_image(self, prompt: str) -> str:
        # Mock image generation
        return f"https://mock-images.com/{hash(prompt)}.jpg"

class VideoGenerationService:
    def __init__(self):
        self.settings = get_settings()

    async def generate_preview(self, images: List[str], audio_url: str) -> str:
        # Mock video generation
        return f"https://mock-videos.com/preview/{hash(''.join(images) + audio_url)}.mp4"
