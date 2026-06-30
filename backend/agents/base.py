import os
from agno.agent import Agent
from agno.models.openai import OpenAIChat
from agno.models.google import Gemini
from agno.models.anthropic import Claude
from agno.storage.sqlite import SqliteStorage
from agno.tools import tool
from config.config import get_settings
from services.memory import MemoryService
from services.scraper import ScraperService
from utils.monitor import monitor_ai_interaction

settings = get_settings()

# Initialize services for tools
memory_service = MemoryService()
scraper_service = ScraperService()

def get_llm_model(provider: str, model_id: str, api_key: str):
    """
    Configure LLM model based on provider (similar to production code pattern)
    
    Args:
        provider: LLM provider name ("openai", "google", "anthropic")
        model_id: Model ID (e.g., "gpt-4o", "gemini-pro", "claude-3-sonnet")
        api_key: API key for authentication
    
    Returns:
        Configured LLM model instance
    """
    if provider.lower() == "openai":
        return OpenAIChat(id=model_id, api_key=api_key)
    elif provider.lower() == "google":
        return Gemini(id=model_id, api_key=api_key)
    elif provider.lower() == "anthropic":
        return Claude(id=model_id, api_key=api_key)
    else:
        raise ValueError(f"Unsupported LLM provider: {provider}")

# Define tools using Agno's @tool decorator
@tool(name="store_context")
async def store_context_tool(project_id: str, step: str, context: dict) -> dict:
    """Store context information for a project step"""
    return await memory_service.store_context(project_id, step, context)

@tool(name="get_context")
async def get_context_tool(project_id: str, step: str) -> dict:
    """Retrieve context information for a project step"""
    return await memory_service.get_context(project_id, step)

@tool(name="scrape_content")
async def scrape_content_tool(url: str) -> dict:
    """Scrape and search content from a URL using Tavily"""
    return await scraper_service.search_content(url)

@tool(name="extract_content")
async def extract_content_tool(url: str) -> dict:
    """Extract content from a URL"""
    return await scraper_service.extract_content(url)

@tool(name="crawl_url")
async def crawl_url_tool(url: str) -> dict:
    """Crawl and extract content from a URL"""
    return await scraper_service.crawl_url(url)

class VideoAgent(Agent):
    def __init__(self, model_id: str, agent_type: str, instructions: str, provider: str = "openai"):
        # Step 1: Configure the LLM model with API key (following production pattern)
        api_key = os.getenv(f"{provider.upper()}_API_KEY")
        if not api_key:
            raise ValueError(f"{provider.upper()}_API_KEY environment variable is required")
        
        # Step 2: Create the LLM model instance with proper configuration
        # This model instance will be passed to AgnoAgent
        model = get_llm_model(provider, model_id, api_key)
        
        # Step 3: Define tools for this agent
        tools = [
            store_context_tool,
            get_context_tool,
            scrape_content_tool,
            extract_content_tool,
            crawl_url_tool
        ]
        
        # Step 4: Initialize AgnoAgent with the configured model
        # The 'model' parameter expects an LLM provider instance (OpenAIChat, Gemini, Claude, etc.)
        super().__init__(
            model=model,  # Pass the configured LLM model instance
            tools=tools,
            storage=SqliteStorage(
                table_name=f"{agent_type}_sessions",
                db_file="videoai.db",
                auto_upgrade_schema=True
            ),
            description=f"You are a {agent_type} agent for video creation",
            instructions=instructions,
            expected_output="Generate the requested content in a clear, professional format",
            add_datetime_to_instructions=True,
            show_tool_calls=True,
            add_history_to_messages=True,
            num_history_runs=3,
            markdown=True,
            telemetry=False,
            debug_mode=os.getenv("DEBUG", "false").lower() == "true"
        )
        
        # Add monitoring
        self.monitor = monitor_ai_interaction

    async def run_with_monitoring(self, prompt: str, **kwargs):
        """Run the agent with monitoring"""
        return await self.monitor("agent", "run")(self.run)(prompt, **kwargs)

    async def generate_with_monitoring(self, prompt: str, **kwargs):
        """Generate content with monitoring"""
        return await self.monitor("agent", "generate")(self.generate)(prompt, **kwargs)
