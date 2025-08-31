from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from prophet import Prophet
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler

from app.database import get_db

router = APIRouter(prefix="/market", tags=["market"])

# Mock market data - replace with actual API integration
MOCK_MARKET_DATA = {
    "delhi": [
        {"date": "2024-01-01", "price": 45.5, "volume": 1200, "quality": "A"},
        {"date": "2024-01-02", "price": 47.2, "volume": 1150, "quality": "A"},
        {"date": "2024-01-03", "price": 46.8, "volume": 1180, "quality": "A"},
    ],
    "mumbai": [
        {"date": "2024-01-01", "price": 48.0, "volume": 980, "quality": "A"},
        {"date": "2024-01-02", "price": 49.5, "volume": 950, "quality": "A"},
        {"date": "2024-01-03", "price": 48.8, "volume": 970, "quality": "A"},
    ]
}

@router.get("/prices/{market}")
async def get_market_prices(
    market: str,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """Get current market prices for tomatoes"""
    try:
        # In real implementation, fetch from Agmarknet API
        if market.lower() in MOCK_MARKET_DATA:
            return {
                "market": market,
                "current_price": MOCK_MARKET_DATA[market.lower()][-1]["price"],
                "price_history": MOCK_MARKET_DATA[market.lower()][-days:],
                "last_updated": datetime.now().isoformat()
            }
        else:
            raise HTTPException(status_code=404, detail="Market not found")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/prediction/{market}")
async def get_price_prediction(
    market: str,
    days: int = 30,
    db: Session = Depends(get_db)
):
    """Get AI-powered price prediction for tomatoes"""
    try:
        # Get historical price data
        if market.lower() not in MOCK_MARKET_DATA:
            raise HTTPException(status_code=404, detail="Market not found")
        
        historical_data = MOCK_MARKET_DATA[market.lower()]
        
        # Prepare data for Prophet
        df = pd.DataFrame(historical_data)
        df['ds'] = pd.to_datetime(df['date'])
        df['y'] = df['price']
        
        # Train Prophet model
        model = Prophet(
            yearly_seasonality=True,
            weekly_seasonality=True,
            daily_seasonality=False,
            changepoint_prior_scale=0.05
        )
        model.fit(df[['ds', 'y']])
        
        # Generate future dates
        future_dates = pd.DataFrame({
            'ds': pd.date_range(start=datetime.now(), periods=days, freq='D')
        })
        
        # Make prediction
        forecast = model.predict(future_dates)
        
        # Process results
        predictions = []
        for i in range(len(forecast)):
            predictions.append({
                "date": forecast.iloc[i]['ds'].strftime("%Y-%m-%d"),
                "predicted_price": round(forecast.iloc[i]['yhat'], 2),
                "lower_bound": round(forecast.iloc[i]['yhat_lower'], 2),
                "upper_bound": round(forecast.iloc[i]['yhat_upper'], 2),
                "confidence": round(1 - abs(forecast.iloc[i]['yhat'] - forecast.iloc[i]['yhat_lower']) / forecast.iloc[i]['yhat'], 2)
            })
        
        # Calculate trend
        if len(predictions) >= 2:
            trend = "increasing" if predictions[-1]["predicted_price"] > predictions[0]["predicted_price"] else "decreasing"
        else:
            trend = "stable"
        
        return {
            "market": market,
            "prediction_days": days,
            "trend": trend,
            "predictions": predictions,
            "model_info": {
                "algorithm": "Facebook Prophet",
                "seasonality": "Yearly and Weekly",
                "confidence_avg": round(sum(p["confidence"] for p in predictions) / len(predictions), 2)
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/trends/{market}")
async def get_market_trends(
    market: str,
    period: str = "monthly",
    db: Session = Depends(get_db)
):
    """Get market trends and analysis"""
    try:
        if market.lower() not in MOCK_MARKET_DATA:
            raise HTTPException(status_code=404, detail="Market not found")
        
        data = MOCK_MARKET_DATA[market.lower()]
        
        # Calculate trends
        prices = [item["price"] for item in data]
        volumes = [item["volume"] for item in data]
        
        price_change = ((prices[-1] - prices[0]) / prices[0]) * 100 if prices[0] > 0 else 0
        volume_change = ((volumes[-1] - volumes[0]) / volumes[0]) * 100 if volumes[0] > 0 else 0
        
        # Market sentiment analysis
        if price_change > 5:
            sentiment = "bullish"
        elif price_change < -5:
            sentiment = "bearish"
        else:
            sentiment = "neutral"
        
        return {
            "market": market,
            "period": period,
            "price_analysis": {
                "current_price": prices[-1],
                "price_change_percent": round(price_change, 2),
                "price_trend": "up" if price_change > 0 else "down",
                "avg_price": round(sum(prices) / len(prices), 2)
            },
            "volume_analysis": {
                "current_volume": volumes[-1],
                "volume_change_percent": round(volume_change, 2),
                "avg_volume": round(sum(volumes) / len(volumes), 2)
            },
            "market_sentiment": sentiment,
            "recommendations": generate_market_recommendations(price_change, volume_change, sentiment)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/comparison")
async def compare_markets(
    markets: str = "delhi,mumbai",
    db: Session = Depends(get_db)
):
    """Compare tomato prices across different markets"""
    try:
        market_list = markets.split(",")
        comparison_data = []
        
        for market in market_list:
            if market.lower() in MOCK_MARKET_DATA:
                data = MOCK_MARKET_DATA[market.lower()]
                current_price = data[-1]["price"]
                avg_price = sum(item["price"] for item in data) / len(data)
                
                comparison_data.append({
                    "market": market,
                    "current_price": current_price,
                    "average_price": round(avg_price, 2),
                    "price_variance": round(((current_price - avg_price) / avg_price) * 100, 2)
                })
        
        # Find best market for selling
        best_selling = max(comparison_data, key=lambda x: x["current_price"])
        best_buying = min(comparison_data, key=lambda x: x["current_price"])
        
        return {
            "markets": comparison_data,
            "best_selling_market": best_selling["market"],
            "best_buying_market": best_buying["market"],
            "price_spread": round(best_selling["current_price"] - best_buying["current_price"], 2)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def generate_market_recommendations(price_change: float, volume_change: float, sentiment: str) -> List[str]:
    """Generate market recommendations based on trends"""
    recommendations = []
    
    if sentiment == "bullish":
        recommendations.append("Consider holding inventory for better prices")
        recommendations.append("Market conditions favorable for selling")
    elif sentiment == "bearish":
        recommendations.append("Consider selling before prices drop further")
        recommendations.append("Monitor market closely for recovery signs")
    else:
        recommendations.append("Market stable - maintain current strategy")
    
    if price_change > 10:
        recommendations.append("Significant price increase - evaluate selling strategy")
    elif price_change < -10:
        recommendations.append("Significant price decrease - consider buying opportunities")
    
    if volume_change > 20:
        recommendations.append("High trading volume - increased market activity")
    elif volume_change < -20:
        recommendations.append("Low trading volume - reduced market activity")
    
    return recommendations
