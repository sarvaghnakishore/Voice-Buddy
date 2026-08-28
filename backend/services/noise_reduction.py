import numpy as np
import librosa
import logging

logger = logging.getLogger(__name__)

class NoiseReducer:
    def __init__(self):
        """
        Initialize Noise Reducer.
        In a production environment, this could use RNNoise or specialized models.
        For this implementation, we'll use a spectral gating approach via librosa/numpy.
        """
        pass

    def reduce_noise(self, audio_data: np.ndarray, sr: int = 16000) -> np.ndarray:
        """
        Reduce background noise from audio array
        """
        try:
            # Simple spectral gating / Wiener filtering approximation
            stft = librosa.stft(audio_data)
            stft_mag, stft_phase = librosa.magphase(stft)
            
            # Estimate noise from the first 0.1s or from low energy parts
            noise_est = np.mean(stft_mag[:, :10], axis=1, keepdims=True)
            
            # Apply mask
            mask = np.maximum(0, 1 - (noise_est / (stft_mag + 1e-10)))
            stft_mag_clean = stft_mag * mask
            
            # Reconstruct
            audio_clean = librosa.istft(stft_mag_clean * stft_phase)
            return audio_clean
        except Exception as e:
            logger.error(f"Noise reduction failed: {e}")
            return audio_data
