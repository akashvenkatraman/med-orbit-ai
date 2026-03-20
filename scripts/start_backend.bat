@echo off
title DR Screening Backend
echo ============================================
echo   DR Screening Assistant - Backend Server
echo ============================================
echo.
echo Starting FastAPI on http://localhost:8000
echo.
cd /d "%~dp0backend"
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
