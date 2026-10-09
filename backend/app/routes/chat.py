
from fastapi import APIRouter, HTTPException

from backend.app.models.chat import ChatRequest, ChatResponse
from backend.app.providers.errors import ProviderError
from backend.app.providers.manager import ModelManager

router = APIRouter()
model_manager = ModelManager()


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        if request.provider == "auto":
            result = model_manager.generate_auto(request.message)
            return ChatResponse(**result)

        provider = model_manager.get_provider(request.provider)
        answer = provider.generate(request.message)

        return ChatResponse(
            response=answer,
            provider=request.provider,
            fallback_used=False,
        )

    except ProviderError as exc:
        raise HTTPException(
            status_code=503,
            detail=exc.message,
        ) from exc

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc
