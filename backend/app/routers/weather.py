from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
import httpx
import os
from datetime import datetime, timedelta
import pandas as pd
from prophet import Prophet

from app.database import get_db
from app.models.farming_data import WeatherData

router = APIRouter(prefix="/weather", tags=["weather"])

# OpenWeatherMap API configuration
OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "your_api_key_here")
OPENWEATHER_BASE_URL = "http://api.openweathermap.org/data/2.5"

@router.get("/forecast/{city}")
async def get_weather_forecast(
    city: str,
    days: int = 7,
    db: Session = Depends(get_db)
):
    """Get weather forecast for a specific city"""
    try:
        # Get current weather
        current_url = f"{OPENWEATHER_BASE_URL}/weather"
        params = {
            "q": city,
            "appid": OPENWEATHER_API_KEY,
            "units": "metric"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(current_url, params=params)
            if response.status_code != 200:
                raise HTTPException(status_code=400, detail="City not found")
            
            current_data = response.json()
            
            # Get 5-day forecast
            forecast_url = f"{OPENWEATHER_BASE_URL}/forecast"
            forecast_response = await client.get(forecast_url, params=params)
            forecast_data = forecast_response.json()
            
            # Process forecast data
            forecast_list = []
            for item in forecast_data['list'][:days * 8]:  # 8 forecasts per day
                forecast_list.append({
                    "datetime": item['dt_txt'],
                    "temperature": item['main']['temp'],
                    "humidity": item['main']['humidity'],
                    "rainfall": item.get('rain', {}).get('3h', 0),
                    "wind_speed": item['wind']['speed'],
                    "description": item['weather'][0]['description'],
                    "icon": item['weather'][0]['icon']
                })
            
            # Generate tomato cultivation recommendations
            recommendations = generate_tomato_recommendations(forecast_list)
            
            return {
                "city": city,
                "current_weather": {
                    "temperature": current_data['main']['temp'],
                    "humidity": current_data['main']['humidity'],
                    "description": current_data['weather'][0]['description'],
                    "icon": current_data['weather'][0]['icon']
                },
                "forecast": forecast_list,
                "tomato_recommendations": recommendations
            }
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/forecast-ai/{city}")
async def get_ai_weather_forecast(
    city: str,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """Get AI-powered weather forecast using Prophet model"""
    try:
        # Get historical weather data from database
        historical_data = db.query(WeatherData).order_by(WeatherData.date.desc()).limit(90).all()
        
        if len(historical_data) < 30:
            raise HTTPException(status_code=400, detail="Insufficient historical data for AI forecasting")
        
        # Prepare data for Prophet
        df = pd.DataFrame([
            {
                'ds': data.date,
                'y_temp': data.temperature_high,
                'y_humidity': data.humidity,
                'y_rainfall': data.rainfall
            }
            for data in historical_data
        ])
        
        # Train Prophet models
        temp_model = Prophet(yearly_seasonality=True, weekly_seasonality=True)
        humidity_model = Prophet(yearly_seasonality=True, weekly_seasonality=True)
        rainfall_model = Prophet(yearly_seasonality=True, weekly_seasonality=True)
        
        temp_model.fit(df[['ds', 'y_temp']].rename(columns={'y_temp': 'y'}))
        humidity_model.fit(df[['ds', 'y_humidity']].rename(columns={'y_humidity': 'y'}))
        rainfall_model.fit(df[['ds', 'y_rainfall']].rename(columns={'y_rainfall': 'y'}))
        
        # Generate future dates
        future_dates = pd.DataFrame({
            'ds': pd.date_range(start=datetime.now(), periods=days, freq='D')
        })
        
        # Make predictions
        temp_forecast = temp_model.predict(future_dates)
        humidity_forecast = humidity_model.predict(future_dates)
        rainfall_forecast = rainfall_model.predict(future_dates)
        
        # Combine forecasts
        ai_forecast = []
        for i in range(len(future_dates)):
            ai_forecast.append({
                "date": future_dates.iloc[i]['ds'].strftime("%Y-%m-%d"),
                "temperature": round(temp_forecast.iloc[i]['yhat'], 1),
                "humidity": round(humidity_forecast.iloc[i]['yhat'], 1),
                "rainfall": round(max(0, rainfall_forecast.iloc[i]['yhat']), 1),
                "confidence": {
                    "temperature": round(1 - abs(temp_forecast.iloc[i]['yhat'] - temp_forecast.iloc[i]['yhat_lower']) / temp_forecast.iloc[i]['yhat'], 2),
                    "humidity": round(1 - abs(humidity_forecast.iloc[i]['yhat'] - humidity_forecast.iloc[i]['yhat_lower']) / humidity_forecast.iloc[i]['yhat'], 2),
                    "rainfall": round(1 - abs(rainfall_forecast.iloc[i]['yhat'] - rainfall_forecast.iloc[i]['yhat_lower']) / max(rainfall_forecast.iloc[i]['yhat'], 1), 2)
                }
            })
        
        return {
            "city": city,
            "forecast_days": days,
            "ai_forecast": ai_forecast,
            "model_info": {
                "algorithm": "Facebook Prophet",
                "training_data_points": len(historical_data),
                "seasonality": "Yearly and Weekly"
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def generate_tomato_recommendations(forecast_data: List[Dict]) -> Dict:
    """Generate tomato cultivation recommendations based on weather forecast"""
    recommendations = {
        "planting": "optimal",
        "irrigation": "normal",
        "pest_control": "low_risk",
        "harvesting": "good_conditions",
        "warnings": []
    }
    
    # Analyze temperature patterns
    temperatures = [item['temperature'] for item in forecast_data]
    avg_temp = sum(temperatures) / len(temperatures)
    
    if avg_temp < 15:
        recommendations["planting"] = "delayed"
        recommendations["warnings"].append("Temperature too low for planting")
    elif avg_temp > 35:
        recommendations["planting"] = "avoid"
        recommendations["warnings"].append("Temperature too high for planting")
    
    # Analyze rainfall patterns
    rainfall_total = sum(item['rainfall'] for item in forecast_data)
    
    if rainfall_total > 50:
        recommendations["irrigation"] = "reduced"
        recommendations["warnings"].append("Heavy rainfall expected, reduce irrigation")
    elif rainfall_total < 10:
        recommendations["irrigation"] = "increased"
        recommendations["warnings"].append("Low rainfall expected, increase irrigation")
    
    # Analyze humidity for pest risk
    humidities = [item['humidity'] for item in forecast_data]
    avg_humidity = sum(humidities) / len(humidities)
    
    if avg_humidity > 80:
        recommendations["pest_control"] = "high_risk"
        recommendations["warnings"].append("High humidity - increased risk of fungal diseases")
    
    return recommendations

@router.get("/historical/{city}")
async def get_historical_weather(
    city: str,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """Get historical weather data for a city"""
    try:
        # Get data from database
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        weather_data = db.query(WeatherData).filter(
            WeatherData.date >= start_date
        ).order_by(WeatherData.date.asc()).all()
        
        return {
            "city": city,
            "period": f"Last {days} days",
            "data": [
                {
                    "date": data.date.strftime("%Y-%m-%d"),
                    "temperature_high": data.temperature_high,
                    "temperature_low": data.temperature_low,
                    "humidity": data.humidity,
                    "rainfall": data.rainfall,
                    "wind_speed": data.wind_speed
                }
                for data in weather_data
            ]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
