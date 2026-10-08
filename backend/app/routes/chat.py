from fastapi import APIRouter, HTTPException

from backend.app.models.chat import ChatRequest, ChatResponse
from backend.app.providers.errors import ProviderError
from backend.app.providers.gemini import GeminiProvider


router = APIRouter()

provider = GeminiProvider()


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        response = provider.generate(request.message)

        return ChatResponse(response=response)

    except ProviderError as exc:
        raise HTTPException(
            status_code=503,
            detail=exc.message,
        ) from exc