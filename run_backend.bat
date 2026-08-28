@echo off
cd /d "c:\Users\sarva\voice to text app\backend"
echo Starting Voice Buddy Backend on port 8000...
venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
