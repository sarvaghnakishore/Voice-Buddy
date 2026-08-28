import logging
from typing import Optional
from io import BytesIO
from datetime import datetime
import os

# PDF generation
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
from reportlab.lib.enums import TA_CENTER, TA_LEFT

# DOCX generation
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

logger = logging.getLogger(__name__)

class ExportService:
    def __init__(self, upload_dir: str = "exports"):
        """
        Initialize export service
        
        Args:
            upload_dir: Directory to store exported files
        """
        self.upload_dir = upload_dir
        os.makedirs(upload_dir, exist_ok=True)
    
    def export_to_txt(self, transcript_data: dict) -> bytes:
        """
        Export transcript to plain text
        
        Args:
            transcript_data: Dict with title, text, created_at, etc.
            
        Returns:
            Bytes of TXT file
        """
        try:
            content = []
            content.append("=" * 60)
            content.append(f"TRANSCRIPT: {transcript_data.get('title', 'Untitled')}")
            content.append("=" * 60)
            content.append("")
            content.append(f"Created: {transcript_data.get('created_at', 'Unknown')}")
            content.append(f"Language: {transcript_data.get('language', 'Unknown')}")
            content.append("")
            content.append("-" * 60)
            content.append("CONTENT:")
            content.append("-" * 60)
            content.append("")
            content.append(transcript_data.get('text', ''))
            content.append("")
            
            # Add summary if available
            if transcript_data.get('summary'):
                content.append("")
                content.append("-" * 60)
                content.append("SUMMARY:")
                content.append("-" * 60)
                content.append("")
                content.append(transcript_data['summary'])
            
            text_content = "\n".join(content)
            return text_content.encode('utf-8')
            
        except Exception as e:
            logger.error(f"TXT export failed: {e}")
            raise
    
    def export_to_pdf(self, transcript_data: dict) -> bytes:
        """
        Export transcript to PDF with formatting
        
        Args:
            transcript_data: Dict with title, text, created_at, etc.
            
        Returns:
            Bytes of PDF file
        """
        try:
            buffer = BytesIO()
            doc = SimpleDocTemplate(buffer, pagesize=letter,
                                   rightMargin=72, leftMargin=72,
                                   topMargin=72, bottomMargin=18)
            
            # Container for the 'Flowable' objects
            elements = []
            
            # Define styles
            styles = getSampleStyleSheet()
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=24,
                textColor='#6366f1',
                spaceAfter=30,
                alignment=TA_CENTER
            )
            
            heading_style = ParagraphStyle(
                'CustomHeading',
                parent=styles['Heading2'],
                fontSize=14,
                textColor='#4f46e5',
                spaceAfter=12,
            )
            
            # Add title
            title = Paragraph(transcript_data.get('title', 'Untitled Transcript'), title_style)
            elements.append(title)
            elements.append(Spacer(1, 12))
            
            # Add metadata
            meta_text = f"Created: {transcript_data.get('created_at', 'Unknown')}<br/>"
            meta_text += f"Language: {transcript_data.get('language', 'Unknown')}"
            meta = Paragraph(meta_text, styles['Normal'])
            elements.append(meta)
            elements.append(Spacer(1, 20))
            
            # Add content
            content_heading = Paragraph("Transcript Content", heading_style)
            elements.append(content_heading)
            
            # Split text into paragraphs
            text_paragraphs = transcript_data.get('text', '').split('\n\n')
            for para in text_paragraphs:
                if para.strip():
                    p = Paragraph(para.strip(), styles['BodyText'])
                    elements.append(p)
                    elements.append(Spacer(1, 12))
            
            # Add summary if available
            if transcript_data.get('summary'):
                elements.append(PageBreak())
                summary_heading = Paragraph("Summary", heading_style)
                elements.append(summary_heading)
                summary_para = Paragraph(transcript_data['summary'], styles['BodyText'])
                elements.append(summary_para)
            
            # Build PDF
            doc.build(elements)
            
            # Get PDF bytes
            pdf_bytes = buffer.getvalue()
            buffer.close()
            
            return pdf_bytes
            
        except Exception as e:
            logger.error(f"PDF export failed: {e}")
            raise
    
    def export_to_docx(self, transcript_data: dict) -> bytes:
        """
        Export transcript to DOCX with formatting
        
        Args:
            transcript_data: Dict with title, text, created_at, etc.
            
        Returns:
            Bytes of DOCX file
        """
        try:
            doc = Document()
            
            # Add title
            title = doc.add_heading(transcript_data.get('title', 'Untitled Transcript'), 0)
            title.alignment = WD_ALIGN_PARAGRAPH.CENTER
            
            # Add metadata
            meta_para = doc.add_paragraph()
            meta_para.add_run(f"Created: {transcript_data.get('created_at', 'Unknown')}\n")
            meta_para.add_run(f"Language: {transcript_data.get('language', 'Unknown')}")
            meta_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            
            # Add spacing
            doc.add_paragraph()
            
            # Add content heading
            doc.add_heading('Transcript Content', level=1)
            
            # Add transcript text
            text_paragraphs = transcript_data.get('text', '').split('\n\n')
            for para_text in text_paragraphs:
                if para_text.strip():
                    para = doc.add_paragraph(para_text.strip())
                    para.paragraph_format.line_spacing = 1.5
            
            # Add summary if available
            if transcript_data.get('summary'):
                doc.add_page_break()
                doc.add_heading('Summary', level=1)
                summary_para = doc.add_paragraph(transcript_data['summary'])
                summary_para.paragraph_format.line_spacing = 1.5
            
            # Save to bytes
            buffer = BytesIO()
            doc.save(buffer)
            docx_bytes = buffer.getvalue()
            buffer.close()
            
            return docx_bytes
            
        except Exception as e:
            logger.error(f"DOCX export failed: {e}")
            raise

# Global export service instance
export_service = ExportService()
