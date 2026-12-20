@echo off
cd /d "%~dp0frontend"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo ==============================================
echo Starting PolyShield AI Frontend (React + Vite)
echo ==============================================
call "C:\Program Files\nodejs\npm.cmd" run dev
pause

