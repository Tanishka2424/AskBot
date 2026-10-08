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
                )

            return response.text

        except ProviderError:
            raise

        except TimeoutError as exc:
            raise ProviderError(
                message="Gemini took too long to respond.",
                category="timeout",
                retryable=True,
            ) from exc

        except Exception as exc:
            print(f"Gemini provider error: {type(exc).__name__}: {exc}")

            error_text = str(exc).lower()

            if "api key" in error_text or "authentication" in error_text:
                raise ProviderError(
                    message="Gemini authentication failed.",
                    category="auth",
                    retryable=False,
                ) from exc

            if "quota" in error_text:
                raise ProviderError(
                    message="Gemini quota has been exhausted.",
                    category="quota",
                    retryable=False,
                ) from exc

            if "rate" in error_text or "429" in error_text:
                raise ProviderError(
                    message="Gemini is currently rate limited.",
                    category="rate_limit",
                    retryable=True,
                ) from exc

            raise ProviderError(
                message="Gemini is temporarily unavailable.",
                category="service_error",
                retryable=True,
            ) from exc
        