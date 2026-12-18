@echo off
setlocal enabledelayedexpansion

echo ============================================================================
echo   GRAM PANCHAYAT SEVA - MYSQL DATABASE SETUP
echo ============================================================================

set "ROOT_DIR=%~dp0.."
for %%I in ("%ROOT_DIR%") do set "ROOT_DIR=%%~fI"

set "DB_HOST=localhost"
set "DB_PORT=3306"
set "DB_USERNAME=root"
set "DB_PASSWORD="

if exist "%ROOT_DIR%\credentials\db.env" (
    for /f "usebackq tokens=1,* delims==" %%A in ("%ROOT_DIR%\credentials\db.env") do (
        set "K=%%A"
        if not "!K:~0,1!"=="#" (
            if /I "%%A"=="DB_HOST" set "DB_HOST=%%B"
            if /I "%%A"=="DB_PORT" set "DB_PORT=%%B"
            if /I "%%A"=="DB_USERNAME" set "DB_USERNAME=%%B"
            if /I "%%A"=="DB_PASSWORD" set "DB_PASSWORD=%%B"
        )
    )
)

set "MYSQL_CMD=mysql"
if exist "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" (
    set "MYSQL_CMD=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
)

echo Importing schema from "%ROOT_DIR%\database\schema.sql"...
if "%DB_PASSWORD%"=="" (
    "%MYSQL_CMD%" -h %DB_HOST% -P %DB_PORT% -u %DB_USERNAME% -p < "%ROOT_DIR%\database\schema.sql"
) else (
    "%MYSQL_CMD%" -h %DB_HOST% -P %DB_PORT% -u %DB_USERNAME% -p%DB_PASSWORD% < "%ROOT_DIR%\database\schema.sql"
)

if errorlevel 1 (
    echo [ERROR] MySQL schema setup failed. Check your MySQL service and credentials.
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Database 'gram_panchayat_seva' and all 9 tables are ready!
pause
