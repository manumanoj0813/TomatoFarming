@echo off
title Tomato Farming AI Platform - Quick Start

echo 🍅 Tomato Farming AI Platform - Quick Start
echo =============================================

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker first.
    echo    Visit: https://docs.docker.com/get-docker/
    pause
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose first.
    echo    Visit: https://docs.docker.com/compose/install/
    pause
    exit /b 1
)

echo ✅ Docker and Docker Compose are installed

REM Create .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file with default values...
    (
        echo # API Keys ^(Replace with your actual keys^)
        echo OPENWEATHER_API_KEY=your_openweather_api_key_here
        echo TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
        echo TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
        echo MSG91_API_KEY=your_msg91_api_key_here
        echo.
        echo # Security
        echo SECRET_KEY=your-secret-key-here-change-this-in-production
        echo.
        echo # Optional: Override default ports
        echo # BACKEND_PORT=8000
        echo # FRONTEND_PORT=3000
        echo # POSTGRES_PORT=5432
        echo # REDIS_PORT=6379
    ) > .env
    echo ⚠️  Please edit .env file with your actual API keys before starting
    echo    Required APIs: OpenWeatherMap, Twilio ^(for SMS/IVR^)
    echo.
    pause
)

:menu
cls
echo 🍅 Tomato Farming AI Platform - Quick Start
echo =============================================
echo.
echo Choose an option:
echo 1^) 🚀 Start Platform
echo 2^) 🛑 Stop Platform
echo 3^) 📊 Show Status
echo 4^) 📋 Show Logs
echo 5^) 🔄 Restart Platform
echo 6^) 🗑️  Reset Everything
echo 7^) ❌ Exit
echo.
set /p choice="Enter your choice (1-7): "

if "%choice%"=="1" goto start_services
if "%choice%"=="2" goto stop_services
if "%choice%"=="3" goto show_status
if "%choice%"=="4" goto show_logs
if "%choice%"=="5" goto restart_services
if "%choice%"=="6" goto reset_all
if "%choice%"=="7" goto exit_program
echo ❌ Invalid choice. Please enter 1-7.
pause
goto menu

:start_services
echo 🚀 Starting Tomato Farming AI Platform...
echo    This may take a few minutes on first run...
echo.
docker-compose up -d postgres redis
echo ⏳ Waiting for database to be ready...
timeout /t 10 /nobreak >nul
docker-compose up -d backend
echo ⏳ Waiting for backend to be ready...
timeout /t 15 /nobreak >nul
docker-compose up -d frontend
echo ✅ All services started successfully!
echo.
echo 🌐 Access your application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:8000
echo    API Docs: http://localhost:8000/docs
echo.
echo 📊 Monitor services:
echo    docker-compose ps
echo    docker-compose logs -f [service_name]
echo.
echo 🛑 Stop services:
echo    docker-compose down
echo.
pause
goto menu

:stop_services
echo 🛑 Stopping Tomato Farming AI Platform...
docker-compose down
echo ✅ Services stopped
pause
goto menu

:show_status
echo 📊 Service Status:
docker-compose ps
pause
goto menu

:show_logs
echo 📋 Recent logs:
docker-compose logs --tail=20
pause
goto menu

:restart_services
echo 🔄 Restarting Tomato Farming AI Platform...
docker-compose down
timeout /t 5 /nobreak >nul
goto start_services

:reset_all
echo ⚠️  This will remove all data and containers. Are you sure? (y/N^)
set /p response="Enter y to confirm: "
if /i "%response%"=="y" (
    echo 🗑️  Removing all containers and data...
    docker-compose down -v
    docker system prune -f
    echo ✅ All data and containers removed
) else (
    echo ❌ Reset cancelled
)
pause
goto menu

:exit_program
echo 👋 Goodbye!
exit /b 0
