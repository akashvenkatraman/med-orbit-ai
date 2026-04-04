@echo off
setlocal
title DR Screening Frontend
echo ============================================
echo   DR Screening - Vite + React
echo ============================================
echo.
pushd "%~dp0..\frontend" || exit /b 1
echo Working directory: %CD%
echo App: http://localhost:5173
echo.
if not exist "node_modules\" (
  echo Installing npm dependencies...
  call npm install
  if errorlevel 1 exit /b 1
)
call npm run dev
popd
pause
