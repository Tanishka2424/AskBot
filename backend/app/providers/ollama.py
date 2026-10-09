import requests

from .base import AIProvider
from .errors import ProviderError


class OllamaProvider(AIProvider):

    def __init__(self):
        self.base_url = "http://localhost:11434"
        self.model = "qwen3:1.7b"
        self.timeout = 60

    def generate(self, message: str) -> str:
        try:
            response = requests.post(
                f"{self.base_url}/api/chat",
                json={
                    "model": self.model,
                    "messages": [
                        {
                            "role": "user",
                            "content": message,
                        }
                    ],
                    "stream": False,
                },
                timeout=self.timeout,
            )

            if response.status_code == 404:
                raise ProviderError(
                    message="Ollama model is unavailable. Check that the model is installed.",
                    category="model_unavailable",
                    retryable=False,
                )

            response.raise_for_status()
            data = response.json()

            answer = data.get("message", {}).get("content", "").strip()

            if not answer:
                raise ProviderError(
                    message="Ollama returned an empty response.",
                    category="empty_response",
                    retryable=False,
                )

            return answer

        except ProviderError:
            raise

        except requests.Timeout as exc:
            raise ProviderError(
                message="Ollama took too long to respond.",
                category="timeout",
                retryable=True,
            ) from exc

        except requests.ConnectionError as exc:
            raise ProviderError(
                message="Ollama is unavailable. Make sure Ollama is running.",
                category="connection",
                retryable=True,
            ) from exc

        except requests.RequestException as exc:
            raise ProviderError(
                message="Ollama could not process the request.",
                category="service_error",
                retryable=True,
            ) from exc

        except (ValueError, TypeError) as exc:
            raise ProviderError(
                message="Ollama returned an invalid response.",
                category="invalid_response",
                retryable=True,
            ) from exc