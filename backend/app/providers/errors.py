class ProviderError(Exception):
    def __init__(self, message: str, category: str, retryable: bool = False):
        super().__init__(message)
        self.message = message
        self.category = category
        self.retryable = retryable