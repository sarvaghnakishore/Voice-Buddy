from fastapi import APIRouter, WebSocket, WebSocketDisconnect, UploadFile, File, HTTPException
import asyncio
import logging
import numpy as np
import speech_recognition as sr
import io
import wave

router = APIRouter()
logger = logging.getLogger(__name__)

recognizer = sr.Recognizer()

@router.websocket("/ws/transcribe")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    logger.info("Client connected to Real Audio Stream")
    
    try:
        audio_buffer = bytearray()
        
        while True:
            data = await websocket.receive()
            
            if "bytes" in data:
                audio_chunk = data["bytes"]
                
                if len(audio_chunk) > 0:
                    audio_buffer.extend(audio_chunk)
                    
                    # Process every 1.5 seconds of audio to avoid rate limits
                    if len(audio_buffer) >= 16000 * 4 * 1.5: 
                        # Convert raw float32 bytes to int16 PCM
                        audio_data = np.frombuffer(audio_buffer, dtype=np.float32)
                        audio_data_int16 = (audio_data * 32767).astype(np.int16)
                        
                        # Create valid WAV file in memory
                        wav_io = io.BytesIO()
                        with wave.open(wav_io, 'wb') as wav_file:
                            wav_file.setnchannels(1)
                            wav_file.setsampwidth(2)
                            wav_file.setframerate(16000)
                            wav_file.writeframes(audio_data_int16.tobytes())
                        
                        wav_io.seek(0)
                        
                        # Send to Google Speech API natively via thread pool
                        try:
                            def transcribe_audio():
                                with sr.AudioFile(wav_io) as source:
                                    audio = recognizer.record(source)
                                return recognizer.recognize_google(audio)
                            
                            loop = asyncio.get_event_loop()
                            text = await loop.run_in_executor(None, transcribe_audio)
                            
                            if text:
                                await websocket.send_json({
                                    "text": text + " ",
                                    "language": "en",
                                    "segments": [],
                                    "is_final": False,
                                    "error": None
                                })
                        except sr.UnknownValueError:
                            pass # No speech detected in this chunk
                        except Exception as api_err:
                            logger.error(f"Speech API Error: {api_err}")
                        
                        # Read strictly next chunks (drop old buffer to maintain realtime speed)
                        audio_buffer = bytearray()
                
            elif "text" in data:
                message = data["text"]
                if message == "end":
                    await websocket.send_json({
                        "is_final": True
                    })
                    await websocket.send_json({"status": "completed"})
                    break
                
    except WebSocketDisconnect:
        logger.info("Client disconnected")
    except Exception as e:
        logger.error(f"Error in websocket: {e}")
        try:
            await websocket.send_json({"error": str(e)})
        except:
            pass

@router.post("/upload")
async def upload_audio(file: UploadFile = File(...)):
    try:
        content = await file.read()
        
        # The frontend validates it's a WAV file
        wav_io = io.BytesIO(content)
        
        def transcribe_file():
            with sr.AudioFile(wav_io) as source:
                audio_data = recognizer.record(source)
            return recognizer.recognize_google(audio_data)
            
        loop = asyncio.get_event_loop()
        text = await loop.run_in_executor(None, transcribe_file)
        
        return {"text": text, "filename": file.filename}
        
    except sr.UnknownValueError:
        return {"text": "[No intelligible speech detected in audio file]", "filename": file.filename}
    except Exception as e:
        logger.error(f"Error processing upload: {e}")
        raise HTTPException(status_code=500, detail=str(e))
