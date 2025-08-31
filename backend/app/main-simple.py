from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from datetime import datetime

app = FastAPI(
    title="Tomato Farming AI Platform",
    description="AI-powered tomato farming management system with ML predictions",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "https://your-vercel-domain.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Tomato Farming AI Platform API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "database": "not_connected",
            "ai_models": "not_loaded",
            "communication": "not_configured"
        }
    }

@app.get("/api/weather/current")
async def get_current_weather():
    """Mock weather data for demonstration"""
    return {
        "temperature": 25.5,
        "humidity": 65,
        "precipitation": 0,
        "wind_speed": 12.3,
        "description": "Partly cloudy"
    }

@app.get("/api/weather/forecast")
async def get_weather_forecast():
    """Mock weather forecast for demonstration"""
    return {
        "forecast": [
            {"date": "2024-01-15", "temperature": 26, "humidity": 70, "precipitation": 0},
            {"date": "2024-01-16", "temperature": 24, "humidity": 75, "precipitation": 5},
            {"date": "2024-01-17", "temperature": 28, "humidity": 60, "precipitation": 0}
        ]
    }

@app.get("/api/market/prices")
async def get_market_prices():
    """Mock market prices for demonstration"""
    return {
        "tomato_prices": [
            {"market": "Mumbai", "price_per_kg": 45.50, "date": "2024-01-15"},
            {"market": "Delhi", "price_per_kg": 42.00, "date": "2024-01-15"},
            {"market": "Bangalore", "price_per_kg": 48.75, "date": "2024-01-15"}
        ]
    }

@app.get("/api/soil/analysis")
async def get_soil_analysis():
    """Mock soil analysis for demonstration"""
    return {
        "ph_level": 6.8,
        "nitrogen": "Medium",
        "phosphorus": "High",
        "potassium": "Medium",
        "organic_matter": "Good",
        "recommendations": [
            "Add nitrogen-rich fertilizer",
            "Maintain current phosphorus levels",
            "Consider potassium supplementation"
        ]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
