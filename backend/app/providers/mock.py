from .base import AIProvider


class MockProvider(AIProvider):

    def generate(self, message: str) -> str:
        return f"Mock AskBot response to: {message}"