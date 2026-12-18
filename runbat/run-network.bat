@echo off
setlocal enabledelayedexpansion

echo ============================================================================
echo   GRAM PANCHAYAT SEVA - LAUNCH ON LOCALHOST + LAN NETWORK
echo ============================================================================

set "BAT_DIR=%~dp0"
set "ROOT_DIR=%~dp0.."
for %%I in ("%ROOT_DIR%") do set "ROOT_DIR=%%~fI"

set "LAN_IP=localhost"
for /f "tokens=2 delims=:" %%A in ('ipconfig ^| findstr /i "IPv4" ^| findstr /v "127.0.0.1" ^| findstr /v "169.254."') do (
    set "TEMP_IP=%%A"
    set "TEMP_IP=!TEMP_IP: =!"
    if "!LAN_IP!"=="localhost" set "LAN_IP=!TEMP_IP!"
)

echo.
echo   Local URL   : http://localhost:5173
echo   Network URL : http://!LAN_IP!:5173
echo   Backend API : http://!LAN_IP!:8080
echo.

call "%BAT_DIR%run-all.bat"
