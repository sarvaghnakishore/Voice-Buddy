import numpy as np
import logging
from typing import List, Tuple

logger = logging.getLogger(__name__)

class VADService:
    def __init__(self, threshold: float = 0.01):
        """
        Initialize Voice Activity Detection service.
        
        Args:
            threshold: Energy threshold for detecting speech
        """
        self.threshold = threshold

    def detect_speech(self, audio_data: np.ndarray, sr: int = 16000) -> List[Tuple[float, float]]:
        """
        Detect speech segments in audio array.
        Returns a list of (start, end) timestamps in seconds.
        """
        try:
            # Calculate short-time energy
            frame_length = int(0.03 * sr)  # 30ms frames
            hop_length = int(0.01 * sr)    # 10ms hops
            
            energy = np.array([
                np.sum(audio_data[i:i+frame_length]**2)
                for i in range(0, len(audio_data) - frame_length, hop_length)
            ])
            
            # Normalize energy
            if np.max(energy) > 0:
                energy = energy / np.max(energy)
            
            speech_frames = energy > self.threshold
            
            # Merge adjacent frames into segments
            segments = []
            if len(speech_frames) == 0:
                return []
                
            start_idx = None
            for i, is_speech in enumerate(speech_frames):
                if is_speech and start_idx is None:
                    start_idx = i
                elif not is_speech and start_idx is not None:
                    segments.append((start_idx * hop_length / sr, i * hop_length / sr))
                    start_idx = None
            
            if start_idx is not None:
                segments.append((start_idx * hop_length / sr, len(speech_frames) * hop_length / sr))
            
            return segments
        except Exception as e:
            logger.error(f"VAD failed: {e}")
            return [(0.0, len(audio_data) / sr)]
