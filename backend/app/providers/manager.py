
from .base import AIProvider
from .gemini import GeminiProvider
from .groq import GroqProvider
from .ollama import OllamaProvider
from .errors import ProviderError


class ModelManager:
    def __init__(self):
        self.providers = {}
        self.initialization_errors = {}

        provider_classes = {
            "groq": GroqProvider,
            "gemini": GeminiProvider,
            "ollama": OllamaProvider,
        }

        for name, provider_class in provider_classes.items():
            try:
                self.providers[name] = provider_class()
            except (ValueError, ProviderError) as exc:
                self.initialization_errors[name] = str(exc)
                print(f"Provider '{name}' could not initialize: {exc}")

    def get_provider(self, provider_name: str) -> AIProvider:
        provider = self.providers.get(provider_name)

        if provider is None:
            raise ValueError(
                f"Provider '{provider_name}' is not configured or available."
            )

        return provider

    def generate_auto(self, message: str):
        priority = ["groq", "gemini", "ollama"]
        failures = []

        for name in priority:
            provider = self.providers.get(name)

            if provider is None:
                failures.append(f"{name}: not configured")
                continue

            try:
                answer = provider.generate(message)
                return {
                    "response": answer,
                    "provider": name,
                    "fallback_used": name != priority[0],
                }
            except ProviderError as exc:
                failures.append(f"{name}: {exc.category}")
                print(f"Provider '{name}' failed: {exc.category}")

                if not exc.retryable and exc.category not in {
                    "quota",
                    "rate_limit",
                }:
                    continue

        raise ProviderError(
            "All AI providers are currently unavailable. Please try again later.",
            "all_providers_failed",
            True,
        )
