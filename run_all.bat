@echo off
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo ==============================================
echo Launching PolyShield AI Platform
echo ==============================================
start "PolyShield AI Backend" cmd /k "cd /d "%~dp0" && .\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --port 8000"
timeout /t 3 /nobreak >nul
start "PolyShield AI Frontend" cmd /k "cd /d "%~dp0frontend" && "C:\Program Files\nodejs\npm.cmd" run dev"
echo.
echo Both services have been launched in separate windows!
echo Backend API Docs: http://localhost:8000/docs
echo Frontend UI:      http://localhost:5173
echo.

