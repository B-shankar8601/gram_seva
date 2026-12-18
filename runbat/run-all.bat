@echo off
setlocal enabledelayedexpansion

echo ============================================================================
echo   GRAM PANCHAYAT SEVA - BUILD & LAUNCH FULL APPLICATION
echo ============================================================================

set "BAT_DIR=%~dp0"
set "ROOT_DIR=%~dp0.."
for %%I in ("%ROOT_DIR%") do set "ROOT_DIR=%%~fI"

if not exist "%ROOT_DIR%\backend\build\libs\gram-panchayat-seva-backend-1.0.0.jar" (
    echo Backend JAR not found. Running build first...
    call "%BAT_DIR%build-all.bat"
    if errorlevel 1 exit /b 1
)

if not exist "%ROOT_DIR%\frontend\node_modules" (
    echo Frontend node_modules not found. Running build first...
    call "%BAT_DIR%build-all.bat"
    if errorlevel 1 exit /b 1
)

if not exist "%ROOT_DIR%\credentials\db.env" (
    echo.
    echo [SETUP] credentials\db.env not found.
    set /p INPUT_PASS=Enter your MySQL 'root' password ^(it will be saved to credentials\db.env^): 
    (
        echo DB_HOST=localhost
        echo DB_PORT=3306
        echo DB_NAME=gram_panchayat_seva
        echo DB_USERNAME=root
        echo DB_PASSWORD=!INPUT_PASS!
    ) > "%ROOT_DIR%\credentials\db.env"
    echo Saved credentials\db.env.
)

echo Launching Backend Server in new window...
start "Gram Panchayat Seva - Backend (8080)" cmd /k "call "%BAT_DIR%run-backend.bat""

echo Launching Frontend Dev Server in new window...
start "Gram Panchayat Seva - Frontend (5173)" cmd /k "call "%BAT_DIR%run-frontend.bat""

echo Waiting 8 seconds for Spring Boot and Vite to start...
timeout /t 8 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo Both services are starting!
echo   Frontend         : http://localhost:5173
echo   Backend          : http://localhost:8080
echo   Credentials file : %ROOT_DIR%\credentials\CREDENTIALS.txt
echo.
pause
