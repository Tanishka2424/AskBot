
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

from .base import AIProvider
from .errors import ProviderError


BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BASE_DIR / ".env"

load_dotenv(ENV_FILE)

ASKBOT_SYSTEM_INSTRUCTION = """
You are AskBot, a friendly and concise AI assistant.

Rules:
- Be helpful and accurate.
- Keep answers reasonably short.
- Use simple language.
- Admit when you don't know something.
- Avoid unnecessarily long explanations.
"""


class GeminiProvider(AIProvider):
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError("GEMINI_API_KEY is not configured")

        self.client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=30000),
        )

        self.model = "gemini-3.8-flash"

    def generate(self, message: str) -> str:
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=message,
                config=types.GenerateContentConfig(
                    system_instruction=ASKBOT_SYSTEM_INSTRUCTION,
                    max_output_tokens=1000,
                ),
            )

            if not response.text:
                raise ProviderError(
                    message="Gemini returned an empty response.",
                    category="empty_response",
                    retryable=True,
                )

            return response.text

        except ProviderError:
            raise

        except Exception as exc:
            error_text = str(exc).lower()
            status_code = (
                getattr(exc, "code", None)
                or getattr(exc, "status_code", None)
            )

            # Log the original error safely for debugging.
            api_key = os.getenv("GEMINI_API_KEY", "")
            safe_error = str(exc)

            if api_key:
                safe_error = safe_error.replace(api_key, "[REDACTED]")

            print(
                f"Gemini diagnostic: type={type(exc).__name__}, "
                f"status={status_code}, error={safe_error[:500]}"
            )

            if status_code == 429 or "429" in error_text:
                if any(term in error_text for term in (
                    "quota",
                    "resource_exhausted",
                )):
                    raise ProviderError(
                        "Gemini's usage limit has been reached. "
                        "Please try again later.",
                        category="quota",
                        retryable=True,
                    ) from exc

                raise ProviderError(
                    "Gemini is receiving too many requests. "
                    "Please try again shortly.",
                    category="rate_limit",
                    retryable=True,
                ) from exc

            if (
                status_code in (500, 502, 503, 504)
                or any(term in error_text for term in (
                    "500 internal",
                    "502 bad gateway",
                    "503 unavailable",
                    "504 gateway",
                    "service unavailable",
                    "overloaded",
                ))
            ):
                raise ProviderError(
                    "Gemini is temporarily unavailable. "
                    "Please try again shortly.",
                    category="service_error",
                    retryable=True,
                ) from exc

            if status_code in (401, 403) or any(
                term in error_text
                for term in (
                    "invalid api key",
                    "api key not valid",
                    "unauthenticated",
                    "authentication failed",
                    "permission_denied",
                )
            ):
                raise ProviderError(
                    "Gemini authentication failed. "
                    "Please check your API key and permissions.",
                    category="auth",
                    retryable=False,
                ) from exc

            if isinstance(exc, TimeoutError) or "timeout" in error_text:
                raise ProviderError(
                    "Gemini took too long to respond.",
                    category="timeout",
                    retryable=True,
                ) from exc

            raise ProviderError(
                "Gemini could not complete your request. "
                "Please try again later.",
                category="service_error",
                retryable=True,
            ) from exc
