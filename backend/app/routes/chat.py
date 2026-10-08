from fastapi import APIRouter

from backend.app.models.chat import ChatRequest, ChatResponse
from backend.app.providers.gemini import GeminiProvider
router = APIRouter()

provider = GeminiProvider()


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    response = provider.generate(request.message)

    return ChatResponse(response=response)