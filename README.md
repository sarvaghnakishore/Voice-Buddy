# 🎙️ Voice Buddy - Intelligent AI Voice-to-Text Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Whisper](https://img.shields.io/badge/OpenAI-Whisper-412991?logo=openai)](https://github.com/openai/whisper)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Voice Buddy** is an end-to-end AI-powered voice-to-text platform offering real-time speech transcription, audio file processing, speaker diarization, transcript organization, and semantic search. Designed with a sleek, responsive Next.js frontend and a high-performance FastAPI backend backend by OpenAI Whisper and MongoDB/PostgreSQL storage.

---

## 📌 Features

- 🎤 **Live Speech Transcription**: Real-time microphone audio capture and instant text rendering.
- 📁 **Batch File Audio Transcription**: Upload audio files (`.mp3`, `.wav`, `.m4a`, `.flac`, `.ogg`) for automatic offline AI transcription.
- 🧠 **OpenAI Whisper Integration**: Leverages Whisper models for high accuracy multi-lingual speech-to-text conversion.
- 👥 **Speaker Diarization & Analysis**: Identifies distinct speakers and extracts key topics/keywords from recorded audio sessions.
- 🔍 **Transcript Management & Search**: Easily search, edit, categorize, and export transcriptions into TXT, JSON, or PDF formats.
- 🐳 **Docker-Ready Architecture**: Full multi-container support with Docker Compose for seamless deployment (FastAPI, Next.js, Redis, MongoDB, PostgreSQL, Celery workers).

---

## 🏗️ Architecture Overview

```mermaid
graph TD
    Client[Next.js 16 Frontend Web App]
    API[FastAPI Backend Server]
    Whisper[OpenAI Whisper Engine]
    Celery[Celery Async Task Queue]
    Redis[(Redis Cache / Broker)]
    MongoDB[(MongoDB Transcript Store)]
    PostgreSQL[(PostgreSQL User DB)]

    Client -->|HTTP / REST API| API
    Client -->|WebSockets Real-time| API
    API -->|Auth & Users| PostgreSQL
    API -->|Transcript Metadata| MongoDB
    API -->|Enqueue Audio Tasks| Redis
    Redis --> Celery
    Celery -->|Speech Recognition| Whisper
    Celery -->|Store Result| MongoDB
```

---

## 📁 Repository Structure

```
Voice-Buddy/
├── backend/
│   ├── api/                 # API Routes & Endpoints
│   ├── app/                 # Application Core Setup
│   ├── core/                # Config, DB connections, Celery Worker
│   ├── models/              # Pydantic & ORM Database Schemas
│   ├── services/            # Audio processing & Whisper Service
│   ├── Dockerfile           # Backend Container Config
│   ├── main.py              # FastAPI Application Entrypoint
│   └── requirements.txt     # Python Dependencies
│
├── frontend/
│   ├── app/                 # Next.js App Router (Pages & Views)
│   ├── components/          # Reusable UI Components
│   ├── context/             # React Context State Providers
│   ├── services/            # API Client Services (Axios)
│   ├── package.json         # Node.js Dependencies
│   └── tailwind.config.js   # Tailwind Styling Config
│
├── docker-compose.yml       # Full Stack Orchestration
├── run_backend.bat          # Windows Backend Startup Script
├── run_frontend.bat         # Windows Frontend Startup Script
└── README.md                # Project Documentation
```

---

## ⚡ Quick Start & Local Setup

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & `npm`
- **FFmpeg** (required for Whisper audio processing)
- **MongoDB** & **PostgreSQL** (or Docker)

---

### Option A: Manual Local Development

#### 1. Setup Backend (FastAPI)
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env from example
cp .env.example .env

# Run FastAPI server
python main.py
```
The FastAPI backend will start at `http://localhost:8000`. API Swagger Docs available at `http://localhost:8000/docs`.

#### 2. Setup Frontend (Next.js)
```bash
cd frontend

# Install dependencies
npm install

# Start Next.js development server
npm run dev
```
The Next.js frontend will be running at `http://localhost:3000`.

---

### Option B: Running with Docker Compose

To spin up all services (Frontend, Backend, Redis, MongoDB, PostgreSQL, Celery worker) simultaneously:

```bash
docker-compose up --build
```

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Backend Health Check |
| `POST` | `/api/v1/auth/register` | Register New User Account |
| `POST` | `/api/v1/auth/token` | User Login & JWT Token Generation |
| `POST` | `/api/save-recording` | Save New Audio Transcript |
| `GET` | `/api/recordings` | Fetch All Saved User Transcripts |
| `POST` | `/api/v1/transcribe` | Upload Audio File for Transcription |

---

## 📜 License

This project is licensed under the **MIT License**. See `LICENSE` for details.
