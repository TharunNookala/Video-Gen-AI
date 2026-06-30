from appwrite.client import Client
from appwrite.services.account import Account
from appwrite.services.storage import Storage
from appwrite.services.database import Database
from appwrite.services.functions import Functions
from config.config import get_settings

class AppwriteClient:
    def __init__(self):
        settings = get_settings()
        self.client = Client()
        self.client.set_endpoint(settings.APPWRITE_ENDPOINT)
        self.client.set_project(settings.APPWRITE_PROJECT_ID)
        self.client.set_key(settings.APPWRITE_API_KEY)
        
        self.account = Account(self.client)
        self.storage = Storage(self.client)
        self.database = Database(self.client)
        self.functions = Functions(self.client)

    async def upload_file(self, file_path: str, collection_id: str) -> dict:
        try:
            file = open(file_path, 'rb')
            response = await self.storage.create_file(
                collection_id,
                file,
                read=['role:all'],
                write=['role:all']
            )
            return response
        except Exception as e:
            raise Exception(f"Failed to upload file: {str(e)}")

    async def create_project(self, data: dict) -> dict:
        return await self.database.create_document(
            'projects',
            data
        )

    async def update_project(self, project_id: str, data: dict) -> dict:
        return await self.database.update_document(
            'projects',
            project_id,
            data
        )

    async def get_project(self, project_id: str) -> dict:
        return await self.database.get_document(
            'projects',
            project_id
        )
