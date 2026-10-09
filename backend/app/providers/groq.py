
import os
from pathlib import Path

import requests
from dotenv import load_dotenv

from .base import AIProvider
from .errors import ProviderError


BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

SYSTEM_INSTRUCTION = """
You are AskBot, a friendly and concise AI assistant.
Be helpful and accurate. Use simple language.
If you are unsure, say so.
"""


class GroqProvider(AIProvider):
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY")
        self.base_url = (
            "https://api.groq.com/openai/v1/chat/completions"
        )
        self.model = "openai/gpt-oss-20b"
        self.timeout = 30

        if not self.api_key:
            raise ValueError("GROQ_API_KEY is not configured")

    def generate(self, message: str, history=None) -> str:
        messages = [{"role": "system", "content": SYSTEM_INSTRUCTION}]

        # Include previous conversation messages.
        if history:
            for item in history:
                role = item.get("role")
                content = item.get("content", "")

                if role in ("user", "assistant") and content.strip():
                    messages.append({
                        "role": role,
                        "content": content,
                    })

        # Add the current message last.
        messages.append({"role": "user", "content": message})

        try:
            response = requests.post(
                self.base_url,
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": self.model,
                    "messages": messages,
                    "max_completion_tokens": 1000,
                },
                timeout=self.timeout,
            )

            response.raise_for_status()
            data = response.json()

            answer = (
                data.get("choices", [{}])[0]
                .get("message", {})
                .get("content", "")
                .strip()
            )

            if not answer:
                raise ProviderError(
                    "Groq returned an empty response.",
                    "empty_response",
                )

            return answer

        except ProviderError:
            raise

        except requests.Timeout as exc:
            raise ProviderError(
                "Groq took too long to respond.",
                "timeout",
                True,
            ) from exc

        except requests.ConnectionError as exc:
            raise ProviderError(
                "Could not connect to Groq.",
                "connection",
                True,
            ) from exc

        except requests.HTTPError as exc:
            status = (
                exc.response.status_code
                if exc.response is not None
                else 0
            )

            if status in (401, 403):
                raise ProviderError(
                    "Groq authentication failed. Check the API key.",
                    "auth",
                ) from exc

            if status == 429:
                raise ProviderError(
                    "Groq rate limit or quota reached.",
                    "rate_limit",
                    True,
                ) from exc

            if status >= 500:
                raise ProviderError(
                    "Groq is temporarily unavailable.",
                    "service_error",
                    True,
                ) from exc

            raise ProviderError(
                "Groq rejected the request. Check the model and request settings.",
                "request_error",
            ) from exc

        except requests.RequestException as exc:
            raise ProviderError(
                "Groq could not process the request.",
                "service_error",
                True,
            ) from exc

        except (ValueError, KeyError, IndexError, TypeError) as exc:
            raise ProviderError(
                "Groq returned an invalid response.",
                "invalid_response",
            ) from exc
