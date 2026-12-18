@echo off
setlocal enabledelayedexpansion

echo ============================================================================
echo   GRAM PANCHAYAT SEVA - START SPRING BOOT BACKEND (PORT 8080)
echo ============================================================================

set "ROOT_DIR=%~dp0.."
for %%I in ("%ROOT_DIR%") do set "ROOT_DIR=%%~fI"

if exist "C:\Program Files\Java\jdk-21" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-21"
)

if not defined DB_HOST set "DB_HOST=localhost"
if not defined DB_PORT set "DB_PORT=3306"
if not defined DB_NAME set "DB_NAME=gram_panchayat_seva"
if not defined DB_USERNAME set "DB_USERNAME=root"

if exist "%ROOT_DIR%\credentials\db.env" (
    for /f "usebackq tokens=1,* delims==" %%A in ("%ROOT_DIR%\credentials\db.env") do (
        set "K=%%A"
        if not "!K:~0,1!"=="#" (
            if /I "%%A"=="DB_HOST" set "DB_HOST=%%B"
            if /I "%%A"=="DB_PORT" set "DB_PORT=%%B"
            if /I "%%A"=="DB_NAME" set "DB_NAME=%%B"
            if /I "%%A"=="DB_USERNAME" set "DB_USERNAME=%%B"
            if /I "%%A"=="DB_PASSWORD" set "DB_PASSWORD=%%B"
        )
    )
)

if "%DB_PASSWORD%"=="your_mysql_password_here" set "DB_PASSWORD="
if "%DB_PASSWORD%"=="" (
    echo.
    echo [INFO] MySQL password not found in credentials\db.env.
    set /p DB_PASSWORD=Enter MySQL Password for user '%DB_USERNAME%': 
)

cd /d "%ROOT_DIR%\backend"
set "JAR_FILE=%ROOT_DIR%\backend\build\libs\gram-panchayat-seva-backend-1.0.0.jar"

if exist "%JAR_FILE%" (
    echo Starting backend from built JAR on http://localhost:8080 ...
    "%JAVA_HOME%\bin\java.exe" -jar "%JAR_FILE%" --spring.datasource.username="%DB_USERNAME%" --spring.datasource.password="%DB_PASSWORD%"
) else (
    echo Built JAR not found; running via Gradle bootRun...
    set "GRADLE_CMD=gradle"
    set "LOCAL_GRADLE=%USERPROFILE%\.gradle\wrapper\dists\gradle-8.14.3-all\10utluxaxniiv4wxiphsi49nj\gradle-8.14.3\bin\gradle.bat"
    if exist "!LOCAL_GRADLE!" set "GRADLE_CMD=!LOCAL_GRADLE!"
    call "!GRADLE_CMD!" bootRun --no-daemon
)

if errorlevel 1 (
    echo.
    echo [ERROR] Backend failed to start. Check MySQL service and password in credentials\db.env.
)
pause
