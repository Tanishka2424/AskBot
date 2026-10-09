
import json

import requests

from .base import AIProvider
from .errors import ProviderError


class OllamaProvider(AIProvider):
    def __init__(self):
        self.base_url = "http://localhost:11434"
        self.model = "qwen3:1.7b"
        self.timeout = 120

    def generate(self, message: str, history=None) -> str:
        messages = [
            {
                "role": "system",
                "content": (
                    "You are AskBot, a friendly and concise AI assistant. "
                    "Be helpful, accurate, and use simple language."
                ),
            }
        ]

        if history:
            for item in history:
                role = item.get("role")
                content = item.get("content", "")

                if role in ("user", "assistant") and content.strip():
                    messages.append({
                        "role": role,
                        "content": content,
                    })

        # Add the current message after the previous conversation.
        messages.append({
            "role": "user",
            "content": message,
        })

        try:
            response = requests.post(
                f"{self.base_url}/api/chat",
                json={
                    "model": self.model,
                    "messages": messages,
                    "stream": False,
                },
                timeout=self.timeout,
            )

            if response.status_code == 404:
                raise ProviderError(
                    "Ollama model is unavailable. Check that it is installed.",
                    "model_unavailable",
                )

            response.raise_for_status()

            answer = (
                response.json()
                .get("message", {})
                .get("content", "")
                .strip()
            )

            if not answer:
                raise ProviderError(
                    "Ollama returned an empty response.",
                    "empty_response",
                )

            return answer

        except ProviderError:
            raise

        except requests.Timeout as exc:
            raise ProviderError(
                "Ollama took too long to respond.",
                "timeout",
                True,
            ) from exc

        except requests.ConnectionError as exc:
            raise ProviderError(
                "Ollama is unavailable. Make sure it is running.",
                "connection",
                True,
            ) from exc

        except requests.RequestException as exc:
            raise ProviderError(
                "Ollama could not process the request.",
                "service_error",
                True,
            ) from exc

        except (ValueError, TypeError) as exc:
            raise ProviderError(
                "Ollama returned an invalid response.",
                "invalid_response",
            ) from exc

    def stream_generate(self, message: str):
        try:
            with requests.post(
                f"{self.base_url}/api/chat",
                json={
                    "model": self.model,
                    "messages": [{"role": "user", "content": message}],
                    "stream": True,
                },
                stream=True,
                timeout=(5, self.timeout),
            ) as response:
                if response.status_code == 404:
                    raise ProviderError(
                        "Ollama model is unavailable. Check that it is installed.",
                        "model_unavailable",
                    )

                response.raise_for_status()

                for line in response.iter_lines(decode_unicode=True):
                    if not line:
                        continue

                    data = json.loads(line)

                    if data.get("error"):
                        raise ProviderError(
                            "Ollama could not generate a response.",
                            "service_error",
                            True,
                        )

                    content = data.get("message", {}).get("content", "")
                    if content:
                        yield content

                    if data.get("done"):
                        break

        except ProviderError:
            raise

        except requests.Timeout as exc:
            raise ProviderError(
                "Ollama took too long to respond.",
                "timeout",
                True,
            ) from exc

        except requests.ConnectionError as exc:
            raise ProviderError(
                "Ollama is unavailable. Make sure it is running.",
                "connection",
                True,
            ) from exc

        except requests.RequestException as exc:
            raise ProviderError(
                "Ollama could not process the request.",
                "service_error",
                True,
            ) from exc

        except (ValueError, TypeError) as exc:
            raise ProviderError(
                "Ollama returned an invalid response.",
                "invalid_response",
            ) from exc
