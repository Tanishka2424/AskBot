
from collections import defaultdict, deque
from threading import Lock
from time import monotonic, perf_counter

from fastapi import APIRouter, HTTPException, Request

from app.models.chat import ChatRequest, ChatResponse
from app.providers.errors import ProviderError
from app.providers.manager import ModelManager

router = APIRouter()
model_manager = ModelManager()

# Basic in-memory rate limiter
RATE_LIMIT = 10
WINDOW_SECONDS = 60

_request_times = defaultdict(deque)
_rate_limit_lock = Lock()


def check_rate_limit(client_ip: str) -> None:
    now = monotonic()
    cutoff = now - WINDOW_SECONDS

    with _rate_limit_lock:
        # Remove expired requests for this client
        timestamps = _request_times[client_ip]

        while timestamps and timestamps[0] <= cutoff:
            timestamps.popleft()

        if len(timestamps) >= RATE_LIMIT:
            retry_after = max(
                1,
                int(WINDOW_SECONDS - (now - timestamps[0])),
            )

            raise HTTPException(
                status_code=429,
                detail="Too many chat requests. Please try again shortly.",
                headers={"Retry-After": str(retry_after)},
            )

        timestamps.append(now)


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
def chat(request: ChatRequest, http_request: Request):
    client_ip = (
        http_request.client.host
        if http_request.client
        else "unknown"
    )
    check_rate_limit(client_ip)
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
