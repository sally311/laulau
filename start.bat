@echo off
REM LAULAU Platform - Startup Script for Windows

setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════╗
echo ║   LAULAU Platform - Startup Script     ║
echo ║      Document Management System        ║
echo ╚════════════════════════════════════════╝
echo.

REM Check Node.js
echo [1/4] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not installed. Please install Node.js 16+
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✓ Node.js found: %NODE_VERSION%

REM Check npm
echo [2/4] Checking npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm not installed
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✓ npm found: %NPM_VERSION%

REM Backend setup
echo [3/4] Setting up backend...
cd backend

if not exist ".env" (
    echo Creating .env file...
    copy .env.example .env
    echo ⚠ Please edit backend\.env with your credentials!
)

if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
) else (
    echo ✓ Dependencies already installed
)

cd ..

REM Frontend check
echo [4/4] Checking frontend...
if not exist "frontend" (
    echo ❌ Frontend directory not found
    pause
    exit /b 1
)
echo ✓ Frontend ready

echo.
echo ╔════════════════════════════════════════╗
echo ║   Starting Services...                 ║
echo ╚════════════════════════════════════════╝
echo.

REM Start backend
echo Starting backend server...
cd backend
start "LAULAU Backend" cmd /k npm run dev
cd ..

timeout /t 3 /nobreak

REM Start frontend
echo Starting frontend server...
cd frontend
if exist "python" (
    start "LAULAU Frontend" cmd /k python -m http.server 3000
) else (
    start "LAULAU Frontend" cmd /k npx http-server -p 3000
)
cd ..

echo.
echo ╔════════════════════════════════════════╗
echo ║          🚀 Ready to Use! 🚀           ║
echo ╚════════════════════════════════════════╝
echo.
echo 📱 Frontend: http://localhost:3000
echo 🔌 Backend:  http://localhost:5000
echo 💾 Database: mongodb://localhost:27017/laulau_db
echo.
echo Default Test User:
echo    Phone: +221771234567
echo    Password: SecurePass123!
echo.
echo Next Steps:
echo 1. Open http://localhost:3000 in your browser
echo 2. Click 'Inscription' to create an account
echo 3. Fill in the form and submit
echo 4. Start generating documents!
echo.
echo Configuration:
echo - Backend: backend\.env
echo - API Key: Update OPENAI_API_KEY, SMTP_*, TWILIO_*
echo - Frontend: frontend/assets/js/api.js (API_BASE_URL)
echo.
echo Documentation:
echo - README.md - Full guide
echo - DATABASE_SCHEMA.md - Database structure
echo - INSTALLATION_GUIDE.md - Detailed setup
echo.
echo Happy Building! 🎉
echo.

pause
