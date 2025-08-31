#!/bin/bash

echo "🍅 Tomato Farming AI Platform - Quick Start"
echo "============================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file with default values..."
    cat > .env << EOF
# API Keys (Replace with your actual keys)
OPENWEATHER_API_KEY=your_openweather_api_key_here
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
MSG91_API_KEY=your_msg91_api_key_here

# Security
SECRET_KEY=your-secret-key-here-change-this-in-production

# Optional: Override default ports
# BACKEND_PORT=8000
# FRONTEND_PORT=3000
# POSTGRES_PORT=5432
# REDIS_PORT=6379
EOF
    echo "⚠️  Please edit .env file with your actual API keys before starting"
    echo "   Required APIs: OpenWeatherMap, Twilio (for SMS/IVR)"
fi

# Function to start services
start_services() {
    echo "🚀 Starting Tomato Farming AI Platform..."
    echo "   This may take a few minutes on first run..."
    
    # Start core services
    docker-compose up -d postgres redis
    
    echo "⏳ Waiting for database to be ready..."
    sleep 10
    
    # Start backend
    docker-compose up -d backend
    
    echo "⏳ Waiting for backend to be ready..."
    sleep 15
    
    # Start frontend
    docker-compose up -d frontend
    
    echo "✅ All services started successfully!"
    echo ""
    echo "🌐 Access your application:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend API: http://localhost:8000"
    echo "   API Docs: http://localhost:8000/docs"
    echo ""
    echo "📊 Monitor services:"
    echo "   docker-compose ps"
    echo "   docker-compose logs -f [service_name]"
    echo ""
    echo "🛑 Stop services:"
    echo "   docker-compose down"
}

# Function to stop services
stop_services() {
    echo "🛑 Stopping Tomato Farming AI Platform..."
    docker-compose down
    echo "✅ Services stopped"
}

# Function to show status
show_status() {
    echo "📊 Service Status:"
    docker-compose ps
}

# Function to show logs
show_logs() {
    echo "📋 Recent logs:"
    docker-compose logs --tail=20
}

# Function to reset everything
reset_all() {
    echo "⚠️  This will remove all data and containers. Are you sure? (y/N)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        echo "🗑️  Removing all containers and data..."
        docker-compose down -v
        docker system prune -f
        echo "✅ All data and containers removed"
    else
        echo "❌ Reset cancelled"
    fi
}

# Main menu
while true; do
    echo ""
    echo "Choose an option:"
    echo "1) 🚀 Start Platform"
    echo "2) 🛑 Stop Platform"
    echo "3) 📊 Show Status"
    echo "4) 📋 Show Logs"
    echo "5) 🔄 Restart Platform"
    echo "6) 🗑️  Reset Everything"
    echo "7) ❌ Exit"
    echo ""
    read -p "Enter your choice (1-7): " choice
    
    case $choice in
        1)
            start_services
            ;;
        2)
            stop_services
            ;;
        3)
            show_status
            ;;
        4)
            show_logs
            ;;
        5)
            stop_services
            sleep 5
            start_services
            ;;
        6)
            reset_all
            ;;
        7)
            echo "👋 Goodbye!"
            exit 0
            ;;
        *)
            echo "❌ Invalid choice. Please enter 1-7."
            ;;
    esac
done
