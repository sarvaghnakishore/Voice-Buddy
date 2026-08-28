import asyncio
import io
import os
import whisper
import torch
import numpy as np
from typing import Dict, List, Optional
import logging

logger = logging.getLogger(__name__)

class Transcriber:
    def __init__(self, model_name: str = "base"):
        """
        Initialize Whisper transcriber
        
        Args:
            model_name: Whisper model size (tiny, base, small, medium, large)
                       - tiny: fastest, least accurate
                       - base: good balance (recommended for real-time)
                       - small/medium/large: more accurate but slower
        """
        try:
            # Check if CUDA is available
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
            logger.info(f"Loading Whisper model '{model_name}' on {self.device}")
            
            # Load Whisper model
            self.model = whisper.load_model(model_name, device=self.device)
            
            logger.info(f"Whisper model '{model_name}' loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load Whisper model: {e}")
            raise

    def transcribe(
        self, 
        audio_bytes: bytes,
        language: Optional[str] = "en",
        task: str = "transcribe"
    ) -> Dict:
        """
        Transcribe audio bytes to text with detailed metadata
        
        Args:
            audio_bytes: Raw audio data
            language: Optional language code (e.g., 'en', 'es')
            task: 'transcribe' or 'translate' (translate to English)
            
        Returns:
            Dict with:
                - text: Full transcription
                - language: Detected language
                - segments: List of segments with timestamps
                - words: Per-word timestamps (if available)
        """
        try:
            from services.noise_reduction import NoiseReducer
            from services.diarization import diarization_service
            import tempfile
            import soundfile as sf
            
            audio_array = np.frombuffer(audio_bytes, dtype=np.float32)
            
            # 1. Noise Reduction
            noise_reducer = NoiseReducer()
            audio_array = noise_reducer.reduce_noise(audio_array)
            
            # 2. Diarization (requires file)
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                sf.write(tmp.name, audio_array, 16000)
                tmp_path = tmp.name

            speaker_turns = diarization_service.process_audio(tmp_path)
            
            # Debug: Check volume level
            max_amp = np.abs(audio_array).max() if len(audio_array) > 0 else 0
            
            # Skip if it's basically silence or too short
            if max_amp < 0.02 or len(audio_array) < 1600:
                os.unlink(tmp_path)
                return {"text": "", "language": language, "segments": []}

            # 3. Whisper Transcription
            result = self.model.transcribe(
                audio_array,
                language="en",
                task=task,
                word_timestamps=False,
                fp16=False if self.device == "cpu" else True,
                verbose=False
            )
            
            transcription = {
                "text": result["text"].strip(),
                "language": result.get("language", "unknown"),
                "segments": [],
                "speaker_turns": speaker_turns
            }
            
            # 4. Align Speakers
            for segment in result.get("segments", []):
                seg_mid = (segment["start"] + segment["end"]) / 2
                
                current_speaker = "Unknown"
                for turn in speaker_turns:
                    if turn["start"] <= seg_mid <= turn["end"]:
                        current_speaker = turn["speaker"]
                        break
                
                segment_data = {
                    "id": segment["id"],
                    "start": segment["start"],
                    "end": segment["end"],
                    "text": segment["text"].strip(),
                    "speaker": current_speaker,
                    "confidence": segment.get("avg_logprob", 0.0),
                    "words": []
                }
                
                transcription["segments"].append(segment_data)
            
            os.unlink(tmp_path)
            logger.info(f"Transcription completed with {len(speaker_turns)} speaker turns")
            return transcription
            
        except Exception as e:
            logger.error(f"Transcription failed: {e}")
            return {
                "text": "",
                "language": "unknown",
                "segments": [],
                "error": str(e)
            }

    async def transcribe_async(
        self, 
        audio_bytes: bytes,
        language: Optional[str] = None,
        task: str = "transcribe"
    ) -> Dict:
        """
        Async wrapper for transcription
        Runs transcription in a thread pool to avoid blocking
        """
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(
            None, 
            self.transcribe, 
            audio_bytes,
            language,
            task
        )
    
    def transcribe_stream(self, audio_chunk: bytes) -> str:
        """
        Process streaming audio chunk
        For real-time transcription
        
        Note: Whisper is not optimized for streaming, so this
        processes each chunk independently. For better streaming,
        consider using Wav2Vec 2.0 or similar streaming-optimized models.
        """
        try:
            result = self.transcribe(audio_chunk)
            return result.get("text", "")
        except Exception as e:
            logger.error(f"Stream transcription failed: {e}")
            return ""

# Global transcriber instance
# Use 'base.en' for high-accuracy English transcription with context
transcriber = Transcriber(model_name="base.en")
