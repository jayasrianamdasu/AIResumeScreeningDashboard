from pydantic import BaseModel
from typing import List, Optional

class JobCreate(BaseModel):
    title: str
    description: str
    skills: str  # Comma-separated string of skills
    experience: str
    location: str
