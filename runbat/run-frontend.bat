@echo off
echo ============================================================================
echo   GRAM PANCHAYAT SEVA - START REACT FRONTEND (LOCALHOST + NETWORK : 5173)
echo ============================================================================

set "ROOT_DIR=%~dp0.."
for %%I in ("%ROOT_DIR%") do set "ROOT_DIR=%%~fI"

cd /d "%ROOT_DIR%\frontend"
if not exist "node_modules" (
    echo Installing npm dependencies...
    call npm install
)

call npm run dev -- --host
pause
