@echo off
REM ============================================================
REM  Double-click this file to open the Pick & Wear React site
REM  locally. It builds the app (first run) and serves it on a
REM  local web server, then opens your browser.
REM
REM  Why a server (not just double-clicking index.html)? The app
REM  uses ES modules, which Chrome blocks when opened from a file
REM  path. A tiny local server avoids that.
REM ============================================================
cd /d "%~dp0"

if not exist "node_modules" (
  echo Installing dependencies the first time, please wait...
  call npm install
)

echo Building the latest version...
call npm run build

echo.
echo Starting Pick ^& Wear at http://localhost:4173/
start "" http://localhost:4173/
call npm run preview -- --port 4173
pause
