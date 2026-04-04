@echo off
setlocal
title DR Screening Backend
echo ============================================
echo   DR Screening - FastAPI Backend
echo ============================================
echo.
pushd "%~dp0..\backend" || exit /b 1
if exist ".venv\Scripts\activate.bat" call ".venv\Scripts\activate.bat"
echo Working directory: %CD%
echo API: http://localhost:8000
echo.
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
if errorlevel 1 (
  echo.
  echo If Python was not found, install Python 3.11+ or create a venv:
  echo   cd backend ^&^& python -m venv .venv ^&^& .venv\Scripts\activate ^&^& pip install -r requirements.txt
  echo.
)
popd
pause
