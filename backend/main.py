from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.api import api_router
from core.config import settings
from fastapi.staticfiles import StaticFiles
from core.database import connect_to_mongo, close_mongo_connection
from contextlib import asynccontextmanager
import uvicorn
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Import all models 
from models import user
from api.endpoints.transcripts import save_transcript, get_all_transcripts

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()

app = FastAPI(
    title="Voice Buddy API",
    description="Backend for Voice Buddy - Intelligent AI Voice-to-Text Platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")
app.mount("/api/v1/uploads", StaticFiles(directory="uploads"), name="uploads")

# Direct Aliases for User Requested PRD Paths
app.post("/api/save-recording")(save_transcript)
app.get("/api/recordings")(get_all_transcripts)
app.mount("/api/v1/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
async def root():
    return {"message": "Voice Buddy API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
