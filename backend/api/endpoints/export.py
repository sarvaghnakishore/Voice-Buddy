from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import logging
from io import BytesIO

from core.database import get_db
from models.user import Transcript, Summary, User
from services.export_service import export_service
from api.endpoints.users import get_current_user

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/export/{transcript_id}")
async def export_transcript(
    transcript_id: int,
    format: str = Query("txt", regex="^(txt|pdf|docx)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Export a transcript in the specified format
    
    Args:
        transcript_id: ID of the transcript
        format: Export format (txt, pdf, docx)
    
    Returns:
        File download
    """
    # Get transcript
    transcript = db.query(Transcript).filter(
        Transcript.id == transcript_id,
        Transcript.user_id == current_user.id,
        Transcript.is_deleted == False
    ).first()
    
    if not transcript:
        raise HTTPException(status_code=404, detail="Transcript not found")
    
    # Get summary if available
    summary = db.query(Summary).filter(Summary.transcript_id == transcript_id).first()
    
    # Prepare transcript data
    transcript_data = {
        "title": transcript.title,
        "text": transcript.text,
        "created_at": transcript.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        "language": transcript.language or "Unknown",
        "summary": summary.summary_text if summary else None
    }
    
    # Generate export based on format
    try:
        if format == "txt":
            content = export_service.export_to_txt(transcript_data)
            media_type = "text/plain"
            filename = f"{transcript.title.replace(' ', '_')}.txt"
        elif format == "pdf":
            content = export_service.export_to_pdf(transcript_data)
            media_type = "application/pdf"
            filename = f"{transcript.title.replace(' ', '_')}.pdf"
        elif format == "docx":
            content = export_service.export_to_docx(transcript_data)
            media_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            filename = f"{transcript.title.replace(' ', '_')}.docx"
        else:
            raise HTTPException(status_code=400, detail="Invalid format")
        
        # Return as streaming response
        return StreamingResponse(
            BytesIO(content),
            media_type=media_type,
            headers={
                "Content-Disposition": f"attachment; filename={filename}"
            }
        )
        
    except Exception as e:
        logger.error(f"Export failed: {e}")
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")
