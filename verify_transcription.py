import sys
import os

# Add backend to path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    import torch
    import whisper
    import numpy as np
    from services.transcriber import Transcriber
    
    print(f"Torch version: {torch.__version__}")
    print(f"CUDA available: {torch.cuda.is_available()}")
    
    # Initialize transcriber (this will load the model)
    print("Initializing transcriber (base model)...")
    t = Transcriber(model_name="base")
    print("Transcriber initialized successfully!")
    
    # Create 1 second of silence (16kHz, 16-bit PCM equivalent)
    # Whisper expects 16kHz float32
    duration = 1.0
    sample_rate = 16000
    audio_data = np.zeros(int(duration * sample_rate), dtype=np.float32)
    audio_bytes = audio_data.tobytes()
    
    print("Testing transcription with 1s of silence...")
    result = t.transcribe(audio_bytes)
    print(f"Transcription result: '{result.get('text', '')}'")
    
    if result.get('error'):
        print(f"Transcription Error: {result['error']}")
    else:
        print("Transcription logic is functional!")

except Exception as e:
    print(f"FAILED: {e}")
    import traceback
    traceback.print_exc()
