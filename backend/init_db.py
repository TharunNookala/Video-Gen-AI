#!/usr/bin/env python3
"""
Database initialization script
Creates all tables in the SQLite database
"""

import os
import sys

# Add the VideoAI root directory to the Python path
videoai_path = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if videoai_path not in sys.path:
    sys.path.insert(0, videoai_path)

from backend.db.database import engine, Base
from backend.models.user import User
from backend.models.project import Project
from backend.models.image import Image

def init_db():
    """Initialize the database by creating all tables"""
    print("Creating database tables...")
    
    # Import all models to ensure they are registered with Base
    # This ensures all tables are created when we call create_all()
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    print("Database tables created successfully!")

if __name__ == "__main__":
    init_db() 