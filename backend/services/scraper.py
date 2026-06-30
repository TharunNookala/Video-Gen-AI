from tavily import TavilyClient
from typing import Dict, Any
from config.config import get_settings
from utils.monitor import monitor_ai_interaction

class ScraperService:
    def __init__(self):
        settings = get_settings()
        self.client = TavilyClient(api_key=settings.TAVILY_API_KEY)
        self.credit_monitor = CreditMonitor(settings.TAVILY_CREDIT_THRESHOLD)

    @monitor_ai_interaction('scraper', 'search')
    async def search_content(self, query: str) -> Dict:
        try:
            # Check credits before making request
            await self.credit_monitor.check_credits()
            
            result = self.client.search(query)
            
            # Update credit usage
            await self.credit_monitor.update_usage()
            
            return result
        except Exception as e:
            await self.credit_monitor.handle_error()
            raise e

    @monitor_ai_interaction('scraper', 'extract')
    async def extract_content(self, url: str) -> Dict:
        try:
            await self.credit_monitor.check_credits()
            
            result = self.client.extract(url=url)
            
            await self.credit_monitor.update_usage()
            return result
        except Exception as e:
            await self.credit_monitor.handle_error()
            raise e

    @monitor_ai_interaction('scraper', 'crawl')
    async def crawl_url(self, url: str) -> Dict:
        try:
            # Check credits before making request
            await self.credit_monitor.check_credits()
            
            result = self.client.crawl(
                url=url,
                depth=2,  # Crawl depth
                extract_content=True
            )
            
            # Update credit usage
            await self.credit_monitor.update_usage()
            
            return result
        except Exception as e:
            await self.credit_monitor.handle_error()
            raise e

class CreditMonitor:
    def __init__(self, threshold: int):
        self.threshold = threshold
        self.current_credits = 0

    async def check_credits(self):
        if self.current_credits < self.threshold:
            raise Exception("Insufficient credits for operation")

    async def update_usage(self):
        self.current_credits -= 1

    async def handle_error(self):
        # Implement error handling and credit refund logic
        pass
