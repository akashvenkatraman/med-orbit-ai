@echo off
setlocal
title DR Screening Platform
echo Starting backend and frontend in separate windows...
echo Close those windows to stop each server.
echo.
start "DR Backend (8000)" cmd /k "%~dp0start_backend.bat"
timeout /t 3 /nobreak >nul
start "DR Frontend (5173)" cmd /k "%~dp0start_frontend.bat"
exit /b 0
