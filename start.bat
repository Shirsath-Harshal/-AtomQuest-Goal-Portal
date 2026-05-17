@echo off
echo.
echo  =========================================
echo    AtomQuest Goal Portal - Quick Start
echo  =========================================
echo.

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
  echo [ERROR] Node.js is not installed. Please install from https://nodejs.org
  pause
  exit /b 1
)
echo [OK] Node.js found

:: ── Backend Setup ──────────────────────────────────────────────
echo.
echo [1/5] Installing backend dependencies...
cd /d "%~dp0backend"
call npm install --silent
if %errorlevel% neq 0 ( echo [ERROR] npm install failed in backend & pause & exit /b 1 )
echo [OK] Backend dependencies installed

echo [2/5] Generating Prisma client...
call npx prisma generate --silent
if %errorlevel% neq 0 ( echo [ERROR] Prisma generate failed & pause & exit /b 1 )
echo [OK] Prisma client generated

echo [3/5] Pushing database schema (db:push)...
call npx prisma db push
if %errorlevel% neq 0 (
  echo [WARN] db:push failed. Make sure MySQL is running on port 3306
  echo        DATABASE_URL in backend\.env must point to a valid MySQL instance.
  pause
)

echo [4/5] Seeding demo data...
call node prisma/seed.js
echo [OK] Database seeded with demo accounts

:: ── Frontend Setup ─────────────────────────────────────────────
echo.
echo [5/5] Installing frontend dependencies...
cd /d "%~dp0frontend"
call npm install --silent
if %errorlevel% neq 0 ( echo [ERROR] npm install failed in frontend & pause & exit /b 1 )
echo [OK] Frontend dependencies installed

:: ── Launch both servers ────────────────────────────────────────
echo.
echo  =========================================
echo    Starting Backend  ^(port 5000^)...
echo    Starting Frontend ^(port 5173^)...
echo  =========================================
echo.
echo  Open your browser at: http://localhost:5173
echo.
echo  Demo Credentials:
echo    Admin   : admin@atomquest.com    / Password@123
echo    Manager : manager@atomquest.com  / Password@123
echo    Employee: john.doe@atomquest.com / Password@123
echo.

:: Start backend in new window
start "AtomQuest Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

:: Start frontend in new window
start "AtomQuest Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo [OK] Both servers launched in separate windows!
echo.
pause
