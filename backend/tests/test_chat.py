
from unittest.mock import Mock, patch

import pytest
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.providers.errors import ProviderError
from backend.app.routes import chat as chat_route

from backend.app.providers.manager import ModelManager

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_auto_mode_uses_groq_when_available():
    with patch.object(
        chat_route.model_manager,
        "generate_auto",
        return_value={
            "response": "Hello from Groq",
            "provider": "groq",
            "fallback_used": False,
        },
    ) as mock_auto:
        response = client.post(
            "/chat",
            json={
                "message": "Hello",
                "provider": "auto",
                "history": [],
            },
        )

    assert response.status_code == 200
    assert response.json()["provider"] == "groq"
    assert response.json()["response"] == "Hello from Groq"
    assert response.json()["fallback_used"] is False
    mock_auto.assert_called_once_with("Hello", history=[])


def test_auto_mode_reports_all_providers_failed():
    with patch.object(
        chat_route.model_manager,
        "generate_auto",
        side_effect=ProviderError(
            "All AI providers are currently unavailable. Please try again later.",
            category="all_providers_failed",
            retryable=True,
        ),
    ):
        response = client.post(
            "/chat",
            json={
                "message": "Hello",
                "provider": "auto",
                "history": [],
            },
        )

    assert response.status_code == 503
    assert "All AI providers" in response.json()["detail"]


def test_manual_provider_does_not_fallback():
    mock_provider = Mock()
    mock_provider.generate.return_value = "Hello from Ollama"

    with patch.object(
        chat_route.model_manager,
        "get_provider",
        return_value=mock_provider,
    ) as mock_get_provider:
        response = client.post(
            "/chat",
            json={
                "message": "Hello",
                "provider": "ollama",
                "history": [],
            },
        )

    assert response.status_code == 200
    assert response.json()["provider"] == "ollama"
    assert response.json()["fallback_used"] is False
    mock_get_provider.assert_called_once_with("ollama")
    mock_provider.generate.assert_called_once_with(
        "Hello",
        history=[],
    )


def test_conversation_history_is_passed_to_manual_provider():
    mock_provider = Mock()
    mock_provider.generate.return_value = "Your project is AskBot."

    history = [
        {"role": "user", "content": "My project is AskBot."},
        {"role": "assistant", "content": "Got it."},
    ]

    with patch.object(
        chat_route.model_manager,
        "get_provider",
        return_value=mock_provider,
    ):
        response = client.post(
            "/chat",
            json={
                "message": "What is my project?",
                "provider": "ollama",
                "history": history,
            },
        )

    assert response.status_code == 200
    mock_provider.generate.assert_called_once_with(
        "What is my project?",
        history=history,
    )


def test_manual_provider_error_returns_503():
    mock_provider = Mock()
    mock_provider.generate.side_effect = ProviderError(
        "Ollama is unavailable.",
        category="connection_error",
        retryable=True,
    )

    with patch.object(
        chat_route.model_manager,
        "get_provider",
        return_value=mock_provider,
    ):
        response = client.post(
            "/chat",
            json={
                "message": "Hello",
                "provider": "ollama",
                "history": [],
            },
        )

    assert response.status_code == 503
    assert response.json()["detail"] == "Ollama is unavailable."


def test_providers_endpoint():
    response = client.get("/providers")

    assert response.status_code == 200

    data = response.json()
    provider_names = {
        provider["name"] for provider in data["providers"]
    }

    assert provider_names == {"groq", "gemini", "ollama"}

    for provider in data["providers"]:
        assert isinstance(provider["configured"], bool)
        assert provider["status"] in {
            "configured",
            "not_configured",
        }


def test_chat_response_includes_latency_seconds():
    mock_provider = Mock()
    mock_provider.generate.return_value = "Hello from Ollama"

    with patch.object(
        chat_route.model_manager,
        "get_provider",
        return_value=mock_provider,
    ):
        response = client.post(
            "/chat",
            json={
                "message": "Hello",
                "provider": "ollama",
                "history": [],
            },
        )

    assert response.status_code == 200

    data = response.json()
    assert data["provider"] == "ollama"
    assert isinstance(data["latency_seconds"], (int, float))
    assert data["latency_seconds"] >= 0
    assert "latency_ms" not in data



def test_manager_falls_back_from_groq_to_gemini():
    manager = ModelManager.__new__(ModelManager)

    groq = Mock()
    groq.generate.side_effect = ProviderError(
        "Groq is unavailable.",
        category="service_error",
        retryable=True,
    )

    gemini = Mock()
    gemini.generate.return_value = "Hello from Gemini"

    ollama = Mock()

    manager.providers = {
        "groq": groq,
        "gemini": gemini,
        "ollama": ollama,
    }

    result = manager.generate_auto("Hello", history=[])

    assert result["response"] == "Hello from Gemini"
    assert result["provider"] == "gemini"
    assert result["fallback_used"] is True

    groq.generate.assert_called_once_with("Hello", history=[])
    gemini.generate.assert_called_once_with("Hello", history=[])
    ollama.generate.assert_not_called()


def test_manager_falls_back_to_ollama_if_cloud_providers_fail():
    manager = ModelManager.__new__(ModelManager)

    groq = Mock()
    groq.generate.side_effect = ProviderError(
        "Groq unavailable.",
        category="service_error",
        retryable=True,
    )

    gemini = Mock()
    gemini.generate.side_effect = ProviderError(
        "Gemini unavailable.",
        category="service_error",
        retryable=True,
    )

    ollama = Mock()
    ollama.generate.return_value = "Hello from local Ollama"

    manager.providers = {
        "groq": groq,
        "gemini": gemini,
        "ollama": ollama,
    }

    result = manager.generate_auto("Hello", history=[])

    assert result["response"] == "Hello from local Ollama"
    assert result["provider"] == "ollama"
    assert result["fallback_used"] is True

    groq.generate.assert_called_once()
    gemini.generate.assert_called_once()
    ollama.generate.assert_called_once_with("Hello", history=[])


def test_manager_raises_error_when_all_providers_fail():
    manager = ModelManager.__new__(ModelManager)

    providers = {}

    for name in ("groq", "gemini", "ollama"):
        provider = Mock()
        provider.generate.side_effect = ProviderError(
            f"{name} unavailable.",
            category="service_error",
            retryable=True,
        )
        providers[name] = provider

    manager.providers = providers

    with pytest.raises(ProviderError) as exc_info:
        manager.generate_auto("Hello", history=[])

    assert exc_info.value.category == "all_providers_failed"

    for provider in providers.values():
        provider.generate.assert_called_once_with("Hello", history=[])



def test_empty_message_is_rejected():
    response = client.post(
        "/chat",
        json={
            "message": "",
            "provider": "auto",
            "history": [],
        },
    )

    assert response.status_code == 422


def test_invalid_provider_is_rejected():
    response = client.post(
        "/chat",
        json={
            "message": "Hello",
            "provider": "invalid-provider",
            "history": [],
        },
    )

    assert response.status_code == 422
