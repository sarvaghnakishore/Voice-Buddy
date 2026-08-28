import logging
from typing import List, Dict, Optional
from transformers import pipeline
import re

logger = logging.getLogger(__name__)

class NLPService:
    def __init__(self):
        """
        Initialize NLP service with summarization and question generation models
        """
        try:
            # Load summarization pipeline
            logger.info("Loading summarization model...")
            self.summarizer = pipeline(
                "summarization",
                model="facebook/bart-large-cnn",
                device=-1  # CPU mode, use 0 for GPU
            )
            logger.info("Summarization model loaded successfully")
            
            # For flashcard generation, we'll use a simpler rule-based approach
            # In production, you could use T5 or GPT models for better results
            
        except Exception as e:
            logger.error(f"Failed to load NLP models: {e}")
            self.summarizer = None
    
    def summarize(self, text: str, max_length: int = 150, min_length: int = 50) -> Dict:
        """
        Generate a summary of the given text
        
        Args:
            text: Input text to summarize
            max_length: Maximum length of summary
            min_length: Minimum length of summary
            
        Returns:
            Dict with summary_text and bullet_points
        """
        try:
            if not self.summarizer:
                return {
                    "summary_text": text[:500] + "..." if len(text) > 500 else text,
                    "bullet_points": [],
                    "error": "Summarization model not loaded"
                }
            
            # Split long text into chunks if needed (BART has 1024 token limit)
            max_chunk_length = 1000
            if len(text) > max_chunk_length:
                # Summarize in chunks
                chunks = self._split_into_chunks(text, max_chunk_length)
                summaries = []
                
                for chunk in chunks:
                    if len(chunk.strip()) > 100:  # Only summarize substantial chunks
                        result = self.summarizer(
                            chunk,
                            max_length=max_length,
                            min_length=min_length,
                            do_sample=False
                        )
                        summaries.append(result[0]['summary_text'])
                
                # Combine chunk summaries
                combined_summary = " ".join(summaries)
                
                # If combined is still too long, summarize again
                if len(combined_summary) > max_chunk_length:
                    final_result = self.summarizer(
                        combined_summary,
                        max_length=max_length,
                        min_length=min_length,
                        do_sample=False
                    )
                    summary_text = final_result[0]['summary_text']
                else:
                    summary_text = combined_summary
            else:
                # Direct summarization for shorter texts
                result = self.summarizer(
                    text,
                    max_length=max_length,
                    min_length=min_length,
                    do_sample=False
                )
                summary_text = result[0]['summary_text']
            
            # Extract bullet points from summary
            bullet_points = self._extract_bullet_points(summary_text)
            
            return {
                "summary_text": summary_text,
                "bullet_points": bullet_points
            }
            
        except Exception as e:
            logger.error(f"Summarization failed: {e}")
            return {
                "summary_text": text[:500] + "..." if len(text) > 500 else text,
                "bullet_points": [],
                "error": str(e)
            }
    
    def extract_keywords(self, text: str, top_n: int = 10) -> List[str]:
        """
        Extract key terms from text using simple frequency analysis
        
        Args:
            text: Input text
            top_n: Number of keywords to extract
            
        Returns:
            List of keywords
        """
        # Simple keyword extraction (in production, use RAKE, YAKE, or KeyBERT)
        # Remove common stop words
        stop_words = {
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
            'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
            'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
            'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these',
            'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which',
            'who', 'when', 'where', 'why', 'how'
        }
        
        # Tokenize and count
        words = re.findall(r'\b[a-z]{3,}\b', text.lower())
        word_freq = {}
        
        for word in words:
            if word not in stop_words:
                word_freq[word] = word_freq.get(word, 0) + 1
        
        # Sort by frequency
        sorted_words = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)
        keywords = [word for word, freq in sorted_words[:top_n]]
        
        return keywords
    
    def generate_flashcards(self, text: str, num_cards: int = 5) -> List[Dict[str, str]]:
        """
        Generate flashcards (Q&A pairs) from text
        
        Args:
            text: Input text
            num_cards: Number of flashcards to generate
            
        Returns:
            List of flashcards with question and answer
        """
        flashcards = []
        
        # Simple rule-based flashcard generation
        # Split into sentences
        sentences = re.split(r'[.!?]+', text)
        sentences = [s.strip() for s in sentences if len(s.strip()) > 20]
        
        # Generate Q&A pairs from sentences
        for i, sentence in enumerate(sentences[:num_cards]):
            # Extract potential key terms
            words = sentence.split()
            
            if len(words) > 5:
                # Create a fill-in-the-blank style question
                # Find important words (capitalized or longer words)
                important_words = [w for w in words if len(w) > 6 or w[0].isupper()]
                
                if important_words:
                    # Replace first important word with blank
                    target_word = important_words[0]
                    question = sentence.replace(target_word, "______", 1)
                    question = f"Fill in the blank: {question}"
                    answer = target_word
                else:
                    # Create a "What is..." question
                    question = f"What is mentioned in this statement: {sentence[:50]}...?"
                    answer = sentence
                
                flashcards.append({
                    "question": question,
                    "answer": answer,
                    "category": "general"
                })
        
        return flashcards
    
    def _split_into_chunks(self, text: str, max_length: int) -> List[str]:
        """Split text into chunks at sentence boundaries"""
        sentences = re.split(r'[.!?]+', text)
        chunks = []
        current_chunk = ""
        
        for sentence in sentences:
            if len(current_chunk) + len(sentence) < max_length:
                current_chunk += sentence + ". "
            else:
                if current_chunk:
                    chunks.append(current_chunk)
                current_chunk = sentence + ". "
        
        if current_chunk:
            chunks.append(current_chunk)
        
        return chunks
    
    def _extract_bullet_points(self, summary: str) -> List[str]:
        """Extract 3-5 key points from summary"""
        # Split into sentences
        sentences = re.split(r'[.!?]+', summary)
        sentences = [s.strip() for s in sentences if len(s.strip()) > 10]
        
        # Return first 3-5 sentences as bullet points
        return sentences[:5]

# Global NLP service instance
nlp_service = NLPService()
