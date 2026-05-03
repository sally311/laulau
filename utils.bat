@echo off
REM LAULAU Platform - Utility Scripts for Windows

setlocal enabledelayedexpansion

REM Color codes (using exit codes for colors)
set RED=1
set GREEN=2
set YELLOW=3
set BLUE=4

:show_menu
cls
echo.
echo LAULAU Platform - Utility Menu
echo ================================
echo 1. Setup environment (.env)
echo 2. Install dependencies
echo 3. Verify MongoDB
echo 4. Test API health
echo 5. Backup database
echo 6. Reset database
echo 7. Cleanup (remove node_modules)
echo 8. Exit
echo ================================
set /p choice="Choose an option (1-8): "

if "%choice%"=="1" goto setup_env
if "%choice%"=="2" goto install_deps
if "%choice%"=="3" goto verify_mongo
if "%choice%"=="4" goto test_api
if "%choice%"=="5" goto backup_db
if "%choice%"=="6" goto reset_db
if "%choice%"=="7" goto cleanup
if "%choice%"=="8" goto end
echo Invalid option. Please try again.
timeout /t 2 >nul
goto show_menu

:setup_env
cls
echo.
echo Setting up Environment...
echo.
if not exist "backend\.env" (
    echo Creating .env file from template...
    copy backend\.env.example backend\.env
    echo ✓ .env file created
    echo ⚠ Please edit backend\.env with your credentials
) else (
    echo ✓ .env file already exists
)
pause
goto show_menu

:install_deps
cls
echo.
echo Installing Dependencies...
echo.
cd backend
echo Installing backend dependencies...
call npm install
if errorlevel 1 (
    echo ✗ Failed to install backend dependencies
    cd ..
    pause
    goto show_menu
)
echo ✓ Backend dependencies installed
cd ..
pause
goto show_menu

:verify_mongo
cls
echo.
echo Verifying MongoDB Connection...
echo.
mongo --version >nul 2>&1
if errorlevel 1 (
    mongosh --version >nul 2>&1
    if errorlevel 1 (
        echo ⚠ MongoDB CLI not found - check MongoDB is running
    ) else (
        echo ✓ MongoDB CLI (mongosh) found
    )
) else (
    echo ✓ MongoDB CLI found
)
pause
goto show_menu

:test_api
cls
echo.
echo Testing API Health...
echo.
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/health' -UseBasicParsing -ErrorAction Stop; Write-Host '✓ API is responding: ' $response.StatusCode } catch { Write-Host '✗ Cannot reach API at http://localhost:5000' }"
pause
goto show_menu

:backup_db
cls
echo.
echo Backing up Database...
echo.
mongodump --version >nul 2>&1
if errorlevel 1 (
    echo ✗ mongodump not found
    pause
    goto show_menu
)

for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c%%a%%b)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (set mytime=%%a%%b)

set backup_dir=backups\mongodb_%mydate%_%mytime%
mkdir "%backup_dir%"

echo Starting database backup...
mongodump --out "%backup_dir%"

if errorlevel 1 (
    echo ✗ Backup failed
) else (
    echo ✓ Database backed up to %backup_dir%
)
pause
goto show_menu

:reset_db
cls
echo.
echo Resetting Database...
echo.
echo ⚠ This will delete all data!
set /p confirm="Are you sure? (yes/no): "

if not "%confirm%"=="yes" (
    echo Reset cancelled
    pause
    goto show_menu
)

mongo --eval "db.dropDatabase()" >nul 2>&1
if errorlevel 1 (
    mongosh --eval "db.dropDatabase()" >nul 2>&1
    if errorlevel 1 (
        echo ✗ mongosh not found
        pause
        goto show_menu
    )
)
echo ✓ Database reset
pause
goto show_menu

:cleanup
cls
echo.
echo Cleanup...
echo.
echo Removing node_modules...
rmdir /s /q backend\node_modules >nul 2>&1
echo ✓ Cleanup complete
pause
goto show_menu

:end
echo Goodbye!
exit /b 0
