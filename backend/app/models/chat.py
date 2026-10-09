
from typing import Literal

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    provider: Literal["auto", "groq", "gemini", "ollama"] = "auto"


class ChatResponse(BaseModel):
    response: str
    provider: str
    fallback_used: bool = False
