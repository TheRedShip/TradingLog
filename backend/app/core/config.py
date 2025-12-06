from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    DATABASE_PATH: str = "./data/trades.json"
    UPLOAD_PATH: str = "./uploads/screenshots"
    
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    class Config:
        env_file = ".env"

settings = Settings()

# Ensure required directories exist
os.makedirs(os.path.dirname(settings.DATABASE_PATH), exist_ok=True)
os.makedirs(settings.UPLOAD_PATH, exist_ok=True)
