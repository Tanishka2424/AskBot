from fastapi import APIRouter, HTTPException

from backend.app.models.chat import ChatRequest, ChatResponse
from backend.app.providers.errors import ProviderError
from backend.app.providers.manager import ModelManager

from fastapi.responses import StreamingResponse

router = APIRouter()

model_manager = ModelManager()


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        provider = model_manager.get_provider(request.provider)
        response = provider.generate(request.message)

        return ChatResponse(response=response)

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


@router.post("/chat/stream")
def chat_stream(request: ChatRequest):
    if request.provider != "ollama":
        raise HTTPException(
            status_code=400,
            detail="Streaming is currently supported for Ollama only.",
        )

    provider = model_manager.get_provider("ollama")

    def generate():
        try:
            yield from provider.stream_generate(request.message)
        except ProviderError as exc:
            yield f"\n\n[AskBot error: {exc.message}]"

    return StreamingResponse(
        generate(),
        media_type="text/plain; charset=utf-8",
    )
