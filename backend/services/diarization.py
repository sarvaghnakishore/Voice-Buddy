import torch
from pyannote.audio import Pipeline
from core.config import settings
import logging

logger = logging.getLogger(__name__)

class DiarizationService:
    def __init__(self):
        try:
            self.pipeline = Pipeline.from_pretrained(
                "pyannote/speaker-diarization-3.1",
                use_auth_token=settings.HF_TOKEN
            )
            device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
            if self.pipeline:
                self.pipeline.to(device)
            logger.info(f"Diarization pipeline loaded on {device}")
        except Exception as e:
            logger.error(f"Failed to load diarization pipeline: {e}")
            self.pipeline = None

    def process_audio(self, audio_path: str) -> list:
        if not self.pipeline:
            return []
        try:
            diarization = self.pipeline(audio_path)
            turns = []
            for turn, _, speaker in diarization.itertracks(yield_label=True):
                turns.append({
                    "speaker": speaker,
                    "start": turn.start,
                    "end": turn.end
                })
            return turns
        except Exception as e:
            logger.error(f"Diarization failed: {e}")
            return []

diarization_service = DiarizationService()
