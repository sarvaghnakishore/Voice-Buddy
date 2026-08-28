from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserInDB(BaseModel):
    email: EmailStr
    full_name: str
    hashed_password: str
    is_active: bool = True
    role: str = "user"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserProfile(BaseModel):
    email: str
    full_name: str
    created_at: str
