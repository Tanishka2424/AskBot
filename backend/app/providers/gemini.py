import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai

from .base import AIProvider


BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BASE_DIR / ".env"

load_dotenv(ENV_FILE)


class GeminiProvider(AIProvider):

    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError("GEMINI_API_KEY is not configured")

        self.client = genai.Client(api_key=api_key)
        self.model = "gemini-3.8-flash"

    def generate(self, message: str) -> str:
        response = self.client.models.generate_content(
            model=self.model,
            contents=message,
        )

        return response.text