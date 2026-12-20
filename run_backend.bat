@echo off
cd /d "%~dp0"
echo ==============================================
echo Starting PolyShield AI Backend (FastAPI)
echo ==============================================
call .\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --port 8000
pause

