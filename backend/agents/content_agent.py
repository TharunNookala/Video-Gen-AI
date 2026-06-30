from typing import Dict, Any
from .base import VideoAgent
from config.config import get_settings
from utils.monitor import monitor_ai_interaction

settings = get_settings()

class ContentAgent(VideoAgent):
    def __init__(self, provider: str = "openai"):
        super().__init__(
            model_id="gpt-4o",
            agent_type="content",
            provider=provider,
            instructions="""
            You are a content generation agent for video creation. Your tasks include:
            1. Researching topics using web scraping
            2. Generating video scripts
            3. Creating image prompts
            4. Generating captions
            
            Use the provided tools to:
            - Scrape content using Tavily (scrape_content, extract_content, crawl_url tools)
            - Store and retrieve context using Mem0 (store_context, get_context tools)
            - Generate content using your language model
            
            When generating content:
            - Always store your results using store_context tool
            - Retrieve previous context using get_context tool when needed
            - Use web scraping tools to gather research when required
            """
        )

    @monitor_ai_interaction("content", "generate_script")
    async def generate_script(self, topic: str, research: Dict[str, Any] = None) -> str:
        """Generate a video script based on the topic and optional research"""
        prompt = f"""
        Generate a compelling video script about: {topic}
        
        Research context: {research if research else 'No research provided'}
        
        Instructions:
        1. Create an engaging introduction
        2. Develop 3-5 main points
        3. Include a strong conclusion
        4. Add a call-to-action
        
        Use the store_context tool to save your generated script.
        """
        
        # Use the agent's arun method for async execution
        result = await self.arun(prompt)
        return result.content

    @monitor_ai_interaction("content", "generate_captions")
    async def generate_captions(self, script: str) -> Dict[str, Any]:
        """Generate captions for the video script"""
        prompt = f"""
        Generate captions for this video script:
        {script}
        
        Instructions:
        1. Break down the script into caption segments
        2. Each caption should be 1-2 lines maximum
        3. Include timing suggestions
        4. Make captions engaging and readable
        
        Use the store_context tool to save your generated captions.
        """
        
        result = await self.arun(prompt)
        return {"captions": result.content}

    @monitor_ai_interaction("content", "generate_image_prompts")
    async def generate_image_prompts(self, script: str) -> list:
        """Generate image prompts from the script"""
        prompt = f"""
        Generate image prompts for this video script:
        {script}
        
        Instructions:
        1. Identify key visual moments in the script
        2. Create 3-5 descriptive image prompts
        3. Make prompts specific and visual
        4. Ensure prompts match the script content
        
        Use the store_context tool to save your generated prompts.
        """
        
        result = await self.arun(prompt)
        # Parse the result to extract prompts (assuming they're in a list format)
        return [result.content]
