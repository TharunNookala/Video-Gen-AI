import os
from typing import Dict
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from backend.config.config import get_settings

settings = get_settings()

def get_youtube_credentials() -> Dict:
    """Get YouTube API credentials"""
    # Check if credentials exist in environment
    credentials_dict = {
        "access_token": os.getenv("YOUTUBE_ACCESS_TOKEN"),
        "refresh_token": os.getenv("YOUTUBE_REFRESH_TOKEN"),
        "token_uri": "https://oauth2.googleapis.com/token",
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "scopes": ["https://www.googleapis.com/auth/youtube.upload"]
    }
    
    # Validate credentials
    if not credentials_dict["access_token"] or not credentials_dict["refresh_token"]:
        raise Exception("YouTube credentials not found. Please authenticate first.")
    
    return credentials_dict
