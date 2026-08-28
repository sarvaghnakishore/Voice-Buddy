from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from core.database import get_database
from api.endpoints.users import get_current_user
from typing import List, Optional
from datetime import datetime
import uuid
import os
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("")
async def save_transcript(
    audio: Optional[UploadFile] = File(None),
    transcript: str = Form(...),
    duration: str = Form("00:00"),
    db = Depends(get_database),
    current_user: dict = Depends(get_current_user)
):
    audio_url = None
    try:
        if audio and audio.filename:
            logger.info(f"Received audio file: {audio.filename}")
            ext = audio.filename.split(".")[-1] if "." in audio.filename else "webm"
            filename = f"{int(datetime.now().timestamp())}_{uuid.uuid4().hex[:8]}.{ext}"
            filepath = os.path.join(UPLOAD_DIR, filename)
            
            content = await audio.read()
            if not content:
                logger.warning("Received empty audio content")
            
            with open(filepath, 'wb') as out_file:
                out_file.write(content)
                
            # The backend is at port 8000, frontend 3000. 
            # We use absolute-ish path for the database.
            audio_url = f"/api/v1/uploads/{filename}"
            logger.info(f"Saved audio to {filepath}, URL: {audio_url}")

        now = datetime.now()
        doc = {
            "userId": current_user["_id"],
            "title": "Recording " + now.strftime("%b %d, %Y %I:%M %p"),
            "text": transcript,
            "duration": duration,
            "audioUrl": audio_url,
            "status": "Completed",
            "confidence": 98,
            "words": len(transcript.split()),
            "createdAt": now
        }
        
        result = await db["transcripts"].insert_one(doc)
        logger.info(f"Inserted transcript into DB with ID: {result.inserted_id}")
        
        doc["id"] = str(result.inserted_id)
        doc.pop("_id", None)
        doc["userId"] = str(doc["userId"])
        doc["createdAt"] = doc["createdAt"].isoformat()
        
        return doc
    except Exception as e:
        logger.error(f"Error in save_transcript: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Saving failed: {str(e)}")

@router.get("")
async def get_all_transcripts(
    db = Depends(get_database),
    current_user: dict = Depends(get_current_user)
):
    try:
        cursor = db["transcripts"].find({"userId": current_user["_id"]}).sort("createdAt", -1)
        transcripts = await cursor.to_list(length=100)
        
        formatted = []
        for t in transcripts:
            # Safely handle createdAt
            c_date = t.get("createdAt")
            if isinstance(c_date, datetime):
                date_str = c_date.strftime("%b %d, %Y")
            else:
                date_str = str(c_date) if c_date else ""

            formatted.append({
                "id": str(t["_id"]),
                "title": t.get("title", "Untitled Recording"),
                "text": t.get("text", ""),
                "date": date_str,
                "duration": t.get("duration", "00:00"),
                "status": t.get("status", "Completed"),
                "confidence": t.get("confidence", 98),
                "words": t.get("words", 0),
                "audioUrl": t.get("audioUrl")
            })
            
        return formatted
    except Exception as e:
        logger.error(f"Error fetching transcripts: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
