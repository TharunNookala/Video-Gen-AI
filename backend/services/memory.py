from typing import Dict, Any, Optional
import redis
from config.config import get_settings
from utils.monitor import monitor_ai_interaction

class MemoryService:
    def __init__(self):
        settings = get_settings()
        self.client = redis.Redis(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            db=settings.REDIS_DB,
            password=settings.REDIS_PASSWORD
        )

    @monitor_ai_interaction('memory', 'store')
    async def store_context(self, project_id: str, step: str, context: Dict[str, Any]) -> Dict:
        key = f"project:{project_id}:step:{step}"
        self.client.set(
            key,
            context,
            ex=settings.REDIS_TTL  # Time-to-live in seconds
        )
        return {"success": True, "key": key}

    @monitor_ai_interaction('memory', 'get')
    async def get_context(self, project_id: str, step: str) -> Optional[Dict]:
        key = f"project:{project_id}:step:{step}"
        context = self.client.get(key)
        return context if context else None

    @monitor_ai_interaction('memory', 'get_all')
    async def get_project_memory(self, project_id: str) -> Dict:
        pattern = f"project:{project_id}:step:*"
        keys = self.client.keys(pattern)
        memory = {}
        for key in keys:
            step = key.split(':')[-1]
            memory[step] = self.client.get(key)
        return memory
