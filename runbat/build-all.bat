@echo off
setlocal enabledelayedexpansion

echo ============================================================================
echo   GRAM PANCHAYAT SEVA - BUILD ALL (BACKEND + FRONTEND)
echo ============================================================================

set "ROOT_DIR=%~dp0.."
for %%I in ("%ROOT_DIR%") do set "ROOT_DIR=%%~fI"

if exist "C:\Program Files\Java\jdk-21" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-21"
)

set "GRADLE_CMD=gradle"
set "LOCAL_GRADLE=%USERPROFILE%\.gradle\wrapper\dists\gradle-8.14.3-all\10utluxaxniiv4wxiphsi49nj\gradle-8.14.3\bin\gradle.bat"
if exist "%LOCAL_GRADLE%" (
    set "GRADLE_CMD=%LOCAL_GRADLE%"
)

echo.
echo [1/2] Building Spring Boot Backend...
cd /d "%ROOT_DIR%\backend"
call "%GRADLE_CMD%" build -x test --no-daemon
if errorlevel 1 (
    echo [ERROR] Backend build failed!
    pause
    exit /b 1
)

echo.
echo [2/2] Building React + TypeScript Frontend...
cd /d "%ROOT_DIR%\frontend"
if not exist "node_modules" (
    echo Installing npm dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed!
        pause
        exit /b 1
    )
)

call npm run build
if errorlevel 1 (
    echo [ERROR] Frontend build failed!
    pause
    exit /b 1
)

echo.
echo ============================================================================
echo   BUILD SUCCESSFUL!
echo   Backend JAR : %ROOT_DIR%\backend\build\libs\gram-panchayat-seva-backend-1.0.0.jar
echo   Frontend    : %ROOT_DIR%\frontend\dist\
echo ============================================================================
pause
