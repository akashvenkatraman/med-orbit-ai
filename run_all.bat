@echo off
setlocal enabledelayedexpansion

:: Get the absolute path to the project root
set "PROJECT_ROOT=%~dp0"
set "FRONTEND_DIR=%PROJECT_ROOT%frontend"
set "BACKEND_DIR=%PROJECT_ROOT%backend"

echo [1/3] Clearing Vite cache for a clean boot...
if exist "%FRONTEND_DIR%\node_modules\.vite" (
    rmdir /s /q "%FRONTEND_DIR%\node_modules\.vite"
)

echo [2/3] Starting Backend API on port 8000...
start "Backend API" /D "%BACKEND_DIR%" cmd /c "python -m venv .venv & .venv\Scripts\activate & pip install -r requirements.txt & uvicorn main:app --reload --host 0.0.0.0 --port 8000"

echo [3/3] Starting Frontend Dev Server on port 5173...
start "Frontend Dev" /D "%FRONTEND_DIR%" cmd /c "npm install & npm run dev"

echo.
echo All systems initializing. Use http://localhost:5173 to access the dashboard.
echo Close the separate command windows to stop the servers.
pause
