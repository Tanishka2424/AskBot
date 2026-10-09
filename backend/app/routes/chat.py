
from time import perf_counter

from fastapi import APIRouter, HTTPException

from backend.app.models.chat import ChatRequest, ChatResponse
from backend.app.providers.errors import ProviderError
from backend.app.providers.manager import ModelManager


router = APIRouter()
model_manager = ModelManager()


@router.get("/providers")
def provider_status():
    """Report provider configuration, not live connectivity."""
    provider_names = ["groq", "gemini", "ollama"]

    return {
        "providers": [
            {
                "name": name,
                "configured": name in model_manager.providers,
                "status": (
                    "configured"
                    if name in model_manager.providers
                    else "not_configured"
                ),
            }
            for name in provider_names
        ]
    }


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    history = [
        item.model_dump()
        for item in request.history
    ]

    start_time = perf_counter()

    try:
        if request.provider == "auto":
            result = model_manager.generate_auto(
                request.message,
                history=history,
            )

            result["latency_seconds"] = round(
                perf_counter() - start_time, 2
            )

            return ChatResponse(**result)

        provider = model_manager.get_provider(request.provider)

        answer = provider.generate(
            request.message,
            history=history,
        )

        latency_seconds = round(
            perf_counter() - start_time, 2
        )

        return ChatResponse(
            response=answer,
            provider=request.provider,
            fallback_used=False,
            latency_seconds=latency_seconds,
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
