import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "Voice Buddy API"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "YOUR_SUPER_SECRET_KEY_HERE_CHANGE_IN_PROD"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Database - MongoDB
    MONGODB_URL: str = "mongodb://127.0.0.1:27017"
    DATABASE_NAME: str = "voicebuddy"
    
    # Redis Configuration
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # Audio Settings
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE: int = 100 * 1024 * 1024  # 100MB
    
    # Whisper Settings
    WHISPER_MODEL: str = "base"  # tiny, base, small, medium, large
    
    # Hugging Face Token (required for pyannote.audio)
    HF_TOKEN: str = "YOUR_HF_TOKEN_HERE"
    
    class Config:
        env_file = ".env"
        extra = "ignore"
        case_sensitive = False

settings = Settings()
