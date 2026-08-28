from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import logging

from core.database import get_db
from models.user import Transcript, Summary, Flashcard, User
from services.nlp_service import nlp_service
from api.endpoints.users import get_current_user

router = APIRouter()
logger = logging.getLogger(__name__)

class SummarizeRequest(BaseModel):
    max_length: Optional[int] = 150
    min_length: Optional[int] = 50

class SummaryResponse(BaseModel):
    id: int
    transcript_id: int
    summary_text: str
    bullet_points: List[str]
    keywords: List[str]
    
    class Config:
        from_attributes = True

class FlashcardResponse(BaseModel):
    id: int
    transcript_id: int
    question: str
    answer: str
    category: str
    
    class Config:
        from_attributes = True

@router.post("/summarize/{transcript_id}", response_model=SummaryResponse)
async def summarize_transcript(
    transcript_id: int,
    request: SummarizeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate a summary for a transcript
    """
    # Get transcript
    transcript = db.query(Transcript).filter(
        Transcript.id == transcript_id,
        Transcript.user_id == current_user.id,
        Transcript.is_deleted == False
    ).first()
    
    if not transcript:
        raise HTTPException(status_code=404, detail="Transcript not found")
    
    # Generate summary
    logger.info(f"Generating summary for transcript {transcript_id}")
    summary_result = nlp_service.summarize(
        transcript.text,
        max_length=request.max_length,
        min_length=request.min_length
    )
    
    # Extract keywords
    keywords = nlp_service.extract_keywords(transcript.text)
    
    # Check if summary already exists
    existing_summary = db.query(Summary).filter(
        Summary.transcript_id == transcript_id
    ).first()
    
    if existing_summary:
        # Update existing
        existing_summary.summary_text = summary_result["summary_text"]
        existing_summary.bullet_points = summary_result["bullet_points"]
        existing_summary.keywords = keywords
        db.commit()
        db.refresh(existing_summary)
        return existing_summary
    else:
        # Create new summary
        new_summary = Summary(
            transcript_id=transcript_id,
            summary_text=summary_result["summary_text"],
            bullet_points=summary_result["bullet_points"],
            keywords=keywords,
            topics=[]  # Can be enhanced with topic modeling
        )
        db.add(new_summary)
        db.commit()
        db.refresh(new_summary)
        return new_summary

@router.post("/flashcards/{transcript_id}", response_model=List[FlashcardResponse])
async def generate_flashcards(
    transcript_id: int,
    num_cards: int = 5,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate flashcards for a transcript
    """
    # Get transcript
    transcript = db.query(Transcript).filter(
        Transcript.id == transcript_id,
        Transcript.user_id == current_user.id,
        Transcript.is_deleted == False
    ).first()
    
    if not transcript:
        raise HTTPException(status_code=404, detail="Transcript not found")
    
    # Generate flashcards
    logger.info(f"Generating {num_cards} flashcards for transcript {transcript_id}")
    flashcard_data = nlp_service.generate_flashcards(transcript.text, num_cards)
    
    # Delete existing flashcards for this transcript
    db.query(Flashcard).filter(Flashcard.transcript_id == transcript_id).delete()
    
    # Create new flashcards
    flashcards = []
    for card_data in flashcard_data:
        flashcard = Flashcard(
            transcript_id=transcript_id,
            question=card_data["question"],
            answer=card_data["answer"],
            category=card_data.get("category", "general")
        )
        db.add(flashcard)
        flashcards.append(flashcard)
    
    db.commit()
    
    # Refresh all flashcards
    for flashcard in flashcards:
        db.refresh(flashcard)
    
    return flashcards

@router.get("/summary/{transcript_id}", response_model=SummaryResponse)
async def get_summary(
    transcript_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get existing summary for a transcript
    """
    # Verify transcript belongs to user
    transcript = db.query(Transcript).filter(
        Transcript.id == transcript_id,
        Transcript.user_id == current_user.id
    ).first()
    
    if not transcript:
        raise HTTPException(status_code=404, detail="Transcript not found")
    
    # Get summary
    summary = db.query(Summary).filter(Summary.transcript_id == transcript_id).first()
    
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found. Generate one first.")
    
    return summary

@router.get("/flashcards/{transcript_id}", response_model=List[FlashcardResponse])
async def get_flashcards(
    transcript_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get existing flashcards for a transcript
    """
    # Verify transcript belongs to user
    transcript = db.query(Transcript).filter(
        Transcript.id == transcript_id,
        Transcript.user_id == current_user.id
    ).first()
    
    if not transcript:
        raise HTTPException(status_code=404, detail="Transcript not found")
    
    # Get flashcards
    flashcards = db.query(Flashcard).filter(Flashcard.transcript_id == transcript_id).all()
    
    return flashcards
