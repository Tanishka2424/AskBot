
from .base import AIProvider
from .gemini import GeminiProvider
from .groq import GroqProvider
from .ollama import OllamaProvider


class ModelManager:
    def __init__(self):
        self.providers: dict[str, AIProvider] = {
            "gemini": GeminiProvider(),
            "groq": GroqProvider(),
            "ollama": OllamaProvider(),
        }

    def get_provider(self, provider_name: str) -> AIProvider:
        provider = self.providers.get(provider_name)

        if provider is None:
            raise ValueError(f"Unsupported provider: {provider_name}")

        return provider
