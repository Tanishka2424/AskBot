# AskBot

AskBot is a web-based AI assistant designed as a reliable, provider-independent chatbot.

## Project Goal

Build a polished AI chatbot that can continue working even when an individual AI provider or network connection becomes unavailable.

## Planned Features

- Clean responsive chat interface
- Gemini cloud AI
- Ollama local AI
- Automatic provider selection
- Manual provider switching
- Context-preserving model switching
- Automatic fallback
- Provider health checks
- Retry and timeout handling
- Offline/local AI support
- Markdown and code rendering
- Response latency and provider information

## Tech Stack

### Frontend
- React
- Vite
- CSS

### Backend
- Python
- FastAPI

### AI
- Gemini API
- Ollama

## Architecture

```text
Browser
   ↓
React Frontend
   ↓
FastAPI Backend
   ↓
AI Provider Layer
   ├── Gemini
   └── Ollama
   ↓
Response
   ↓
React UI