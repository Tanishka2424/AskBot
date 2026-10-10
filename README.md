# AskBot — Reliable AI Chatbot

AskBot is a web-based AI assistant that integrates multiple AI providers into one chat interface. It aims to improve reliability through automatic provider fallback, manual provider selection, and support for both cloud-based and local AI models.

## Live Demo

- **Frontend:** https://ask-bot-sable.vercel.app/
- **Backend API:** https://askbot-7uja.onrender.com/
- **Health Check:** https://askbot-7uja.onrender.com/health

## Key Features

- Chat interface built with React.
- Integration with Groq, Google Gemini, and Ollama.
- Automatic provider selection and fallback.
- Manual AI provider selection.
- Conversation context passed with chat requests.
- Provider error handling and retry/timeout support where configured.
- Request rate limiting: 10 chat requests per minute per client IP.
- Response latency and provider information.
- Markdown and code rendering.
- Local AI support through Ollama when configured.

## Technology Stack

**Frontend:** React, Vite, JavaScript, CSS

**Backend:** Python, FastAPI

**AI Providers:** Groq API, Google Gemini API, Ollama

**Deployment:** Vercel (frontend), Render (backend)

## Architecture

```text
User
  |
  v
React Frontend
  |
  v
FastAPI Backend
  |
  +--> Request Validation and Rate Limiting
  |
  v
AI Provider Manager
  |
  +--> Groq
  +--> Gemini
  +--> Ollama
  |
  v
Response and Provider Metadata
  |
  v
React Chat Interface
```

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/Tanishka2424/AskBot.git
cd AskBot
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required API keys and settings using the provided environment example. Do not commit real API keys.

Start the backend from the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Backend health check: `http://127.0.0.1:8000/health`

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## Reliability and Error Handling

AskBot includes provider error handling and automatic fallback through its provider manager. Its rate limiter restricts repeated chat requests and returns HTTP `429 Too Many Requests` when the configured limit is exceeded.

The current rate limiter uses in-memory state. Its counters reset when the backend restarts and are not shared between multiple backend instances. A production deployment with multiple instances should use a shared rate-limiting store and correctly configured trusted-proxy handling.

## Security

- API keys should be stored in environment variables.
- API keys must not be exposed in frontend code or committed to Git.
- CORS should allow only the intended frontend origins.
- Rate limiting helps control excessive requests but is not a substitute for authentication or abuse prevention.

## Future Improvements

- User authentication and account management.
- Persistent server-side conversation storage.
- Voice input.
- Image and file uploads.
- Improved deployment and monitoring.

## Project Goal

The goal of AskBot is to provide a unified AI chat experience that can handle provider failures gracefully and offer users flexibility between cloud and local AI models.

