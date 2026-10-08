from fastapi import FastAPI

from backend.app.routes.chat import router as chat_router

app = FastAPI(title="AskBot API")


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(chat_router)