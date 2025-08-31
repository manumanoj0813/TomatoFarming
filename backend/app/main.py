from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
import uvicorn
from datetime import datetime, date
import pandas as pd

from app.database import get_db, engine, Base
from app.models.farming_data import Crop, WeatherData, FarmingRecord, Prediction
from app.ai_models import AIModelManager
from app.services.communication import CommunicationService
from app.routers.weather import router as weather_router
from app.routers.market import router as market_router
from app.routers.soil import router as soil_router

# Create database tables
Base.metadata.create_all(bind=engine)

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

# Initialize services
ai_manager = AIModelManager()
comm_service = CommunicationService()

@app.get("/")
async def root():
    return {"message": "Tomato Farming AI Platform API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "database": "connected",
            "ai_models": ai_manager.get_model_performance(),
            "communication": comm_service.get_communication_status()
        }
    }

# Crop Management Endpoints
@app.post("/crops/", response_model=Dict)
async def create_crop(
    name: str,
    variety: str,
    planting_date: date,
    expected_harvest_date: date,
    area_hectares: float,
    db: Session = Depends(get_db)
):
    crop = Crop(
        name=name,
        variety=variety,
        planting_date=planting_date,
        expected_harvest_date=expected_harvest_date,
        area_hectares=area_hectares,
        status="planted"
    )
    db.add(crop)
    db.commit()
    db.refresh(crop)
    
    return {"message": "Crop created successfully", "crop_id": crop.id}

@app.get("/crops/", response_model=List[Dict])
async def get_crops(db: Session = Depends(get_db)):
    crops = db.query(Crop).all()
    return [
        {
            "id": crop.id,
            "name": crop.name,
            "variety": crop.variety,
            "planting_date": crop.planting_date,
            "expected_harvest_date": crop.expected_harvest_date,
            "area_hectares": crop.area_hectares,
            "status": crop.status,
            "created_at": crop.created_at
        }
        for crop in crops
    ]

@app.get("/crops/{crop_id}", response_model=Dict)
async def get_crop(crop_id: int, db: Session = Depends(get_db)):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    
    return {
        "id": crop.id,
        "name": crop.name,
        "variety": crop.variety,
        "planting_date": crop.planting_date,
        "expected_harvest_date": crop.expected_harvest_date,
        "area_hectares": crop.area_hectares,
        "status": crop.status,
        "created_at": crop.created_at
    }

# Weather Data Endpoints
@app.post("/weather/", response_model=Dict)
async def add_weather_data(
    temperature_high: float,
    temperature_low: float,
    humidity: float,
    rainfall: float,
    wind_speed: float,
    db: Session = Depends(get_db)
):
    weather = WeatherData(
        date=datetime.now(),
        temperature_high=temperature_high,
        temperature_low=temperature_low,
        humidity=humidity,
        rainfall=rainfall,
        wind_speed=wind_speed
    )
    db.add(weather)
    db.commit()
    db.refresh(weather)
    
    return {"message": "Weather data added successfully", "weather_id": weather.id}

@app.get("/weather/", response_model=List[Dict])
async def get_weather_data(
    limit: int = 30,
    db: Session = Depends(get_db)
):
    weather_data = db.query(WeatherData).order_by(WeatherData.date.desc()).limit(limit).all()
    return [
        {
            "id": w.id,
            "date": w.date,
            "temperature_high": w.temperature_high,
            "temperature_low": w.temperature_low,
            "humidity": w.humidity,
            "rainfall": w.rainfall,
            "wind_speed": w.wind_speed
        }
        for w in weather_data
    ]

# Farming Records Endpoints
@app.post("/farming-records/", response_model=Dict)
async def create_farming_record(
    crop_id: int,
    activity_type: str,
    description: str,
    cost: float = 0.0,
    notes: str = "",
    db: Session = Depends(get_db)
):
    # Verify crop exists
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    
    record = FarmingRecord(
        crop_id=crop_id,
        date=datetime.now(),
        activity_type=activity_type,
        description=description,
        cost=cost,
        notes=notes
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    
    return {"message": "Farming record created successfully", "record_id": record.id}

@app.get("/farming-records/", response_model=List[Dict])
async def get_farming_records(
    crop_id: Optional[int] = None,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    query = db.query(FarmingRecord)
    if crop_id:
        query = query.filter(FarmingRecord.crop_id == crop_id)
    
    records = query.order_by(FarmingRecord.date.desc()).limit(limit).all()
    return [
        {
            "id": r.id,
            "crop_id": r.crop_id,
            "date": r.date,
            "activity_type": r.activity_type,
            "description": r.description,
            "cost": r.cost,
            "notes": r.notes
        }
        for r in records
    ]

# AI Model Training and Prediction Endpoints
@app.post("/ai/train/scikit", response_model=Dict)
async def train_scikit_model(db: Session = Depends(get_db)):
    try:
        # Get farming records and weather data for training
        records = db.query(FarmingRecord).all()
        weather_data = db.query(WeatherData).all()
        
        if not records or not weather_data:
            raise HTTPException(status_code=400, detail="Insufficient data for training")
        
        # Create training dataset (simplified for demo)
        training_data = []
        for record in records:
            # Find closest weather data
            weather = min(weather_data, key=lambda w: abs((w.date - record.date).days))
            training_data.append({
                'crop_name': 'tomato',  # Simplified
                'activity_type': record.activity_type,
                'temperature_high': weather.temperature_high,
                'temperature_low': weather.temperature_low,
                'humidity': weather.humidity,
                'rainfall': weather.rainfall,
                'wind_speed': weather.wind_speed,
                'area_hectares': 1.0,  # Default value
                'yield_estimate': record.cost * 10  # Simplified yield estimation
            })
        
        df = pd.DataFrame(training_data)
        result = ai_manager.train_scikit_model(df, 'yield_estimate')
        
        if result:
            return {"message": "Scikit-learn model trained successfully", "metrics": result}
        else:
            raise HTTPException(status_code=500, detail="Model training failed")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/train/pytorch", response_model=Dict)
async def train_pytorch_model(db: Session = Depends(get_db)):
    try:
        # Similar training data preparation as above
        records = db.query(FarmingRecord).all()
        weather_data = db.query(WeatherData).all()
        
        if not records or not weather_data:
            raise HTTPException(status_code=400, detail="Insufficient data for training")
        
        training_data = []
        for record in records:
            weather = min(weather_data, key=lambda w: abs((w.date - record.date).days))
            training_data.append({
                'crop_name': 'tomato',
                'activity_type': record.activity_type,
                'temperature_high': weather.temperature_high,
                'temperature_low': weather.temperature_low,
                'humidity': weather.humidity,
                'rainfall': weather.rainfall,
                'wind_speed': weather.wind_speed,
                'area_hectares': 1.0,
                'yield_estimate': record.cost * 10
            })
        
        df = pd.DataFrame(training_data)
        result = ai_manager.train_pytorch_model(df, 'yield_estimate')
        
        if result:
            return {"message": "PyTorch model trained successfully", "metrics": result}
        else:
            raise HTTPException(status_code=500, detail="Model training failed")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/predict", response_model=Dict)
async def predict_yield(
    crop_id: int,
    model_type: str = "scikit",
    db: Session = Depends(get_db)
):
    try:
        # Get crop and recent weather data
        crop = db.query(Crop).filter(Crop.id == crop_id).first()
        if not crop:
            raise HTTPException(status_code=404, detail="Crop not found")
        
        recent_weather = db.query(WeatherData).order_by(WeatherData.date.desc()).first()
        if not recent_weather:
            raise HTTPException(status_code=400, detail="No weather data available")
        
        features = {
            'crop_name': crop.name,
            'activity_type': 'growing',
            'temperature_high': recent_weather.temperature_high,
            'temperature_low': recent_weather.temperature_low,
            'humidity': recent_weather.humidity,
            'rainfall': recent_weather.rainfall,
            'wind_speed': recent_weather.wind_speed,
            'area_hectares': crop.area_hectares
        }
        
        prediction = ai_manager.predict_yield(features, model_type)
        
        if "error" in prediction:
            raise HTTPException(status_code=400, detail=prediction["error"])
        
        # Save prediction to database
        pred_record = Prediction(
            crop_id=crop_id,
            prediction_date=datetime.now(),
            predicted_yield=prediction["predicted_yield"],
            confidence_score=prediction["confidence_score"],
            model_used=prediction["model_used"],
            features_used=prediction["features_used"]
        )
        db.add(pred_record)
        db.commit()
        
        return prediction
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Communication Endpoints
@app.post("/communication/sms", response_model=Dict)
async def send_sms(
    phone_number: str,
    message: str,
    provider: str = "twilio"
):
    result = comm_service.send_sms(phone_number, message, provider)
    
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    
    return result

@app.post("/communication/ivr", response_model=Dict)
async def make_ivr_call(
    phone_number: str,
    message_url: str,
    callback_url: str = None
):
    result = comm_service.make_ivr_call(phone_number, message_url, callback_url)
    
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    
    return result

@app.post("/communication/farming-alert", response_model=Dict)
async def send_farming_alert(
    phone_number: str,
    alert_type: str,
    details: str
):
    result = comm_service.send_farming_alert(phone_number, alert_type, details)
    
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    
    return result

@app.post("/communication/weather-alert", response_model=Dict)
async def send_weather_alert(
    phone_number: str,
    weather_data: Dict
):
    result = comm_service.send_weather_alert(phone_number, weather_data)
    
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    
    return result

# Analytics and Dashboard Endpoints
@app.get("/analytics/crop-summary", response_model=Dict)
async def get_crop_summary(db: Session = Depends(get_db)):
    total_crops = db.query(Crop).count()
    active_crops = db.query(Crop).filter(Crop.status.in_(["planted", "growing"])).count()
    harvested_crops = db.query(Crop).filter(Crop.status == "harvested").count()
    
    total_records = db.query(FarmingRecord).count()
    total_cost = db.query(FarmingRecord).with_entities(
        db.func.sum(FarmingRecord.cost)
    ).scalar() or 0
    
    return {
        "total_crops": total_crops,
        "active_crops": active_crops,
        "harvested_crops": harvested_crops,
        "total_activities": total_records,
        "total_cost": total_cost
    }

@app.get("/analytics/weather-trends", response_model=List[Dict])
async def get_weather_trends(
    days: int = 7,
    db: Session = Depends(get_db)
):
    from datetime import timedelta
    
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)
    
    weather_data = db.query(WeatherData).filter(
        WeatherData.date >= start_date
    ).order_by(WeatherData.date.asc()).all()
    
    return [
        {
            "date": w.date.strftime("%Y-%m-%d"),
            "temperature_high": w.temperature_high,
            "temperature_low": w.temperature_low,
            "humidity": w.humidity,
            "rainfall": w.rainfall,
            "wind_speed": w.wind_speed
        }
        for w in weather_data
    ]

# Include routers
app.include_router(weather_router)
app.include_router(market_router)
app.include_router(soil_router)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)


