from fastapi import APIRouter
from api.endpoints import auth, audio, users, transcripts

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(audio.router, prefix="/audio", tags=["audio"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(transcripts.router, prefix="/transcripts", tags=["transcripts"])
