from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Crop(Base):
    __tablename__ = "crops"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    variety = Column(String)
    planting_date = Column(DateTime)
    expected_harvest_date = Column(DateTime)
    area_hectares = Column(Float)
    status = Column(String)  # planted, growing, harvesting, harvested
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    farming_records = relationship("FarmingRecord", back_populates="crop")

class WeatherData(Base):
    __tablename__ = "weather_data"
    
    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, index=True)
    temperature_high = Column(Float)
    temperature_low = Column(Float)
    humidity = Column(Float)
    rainfall = Column(Float)
    wind_speed = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class FarmingRecord(Base):
    __tablename__ = "farming_records"
    
    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"))
    date = Column(DateTime, index=True)
    activity_type = Column(String)  # watering, fertilizing, pest_control, etc.
    description = Column(Text)
    cost = Column(Float)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    crop = relationship("Crop", back_populates="farming_records")

class Prediction(Base):
    __tablename__ = "predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"))
    prediction_date = Column(DateTime, index=True)
    predicted_yield = Column(Float)
    confidence_score = Column(Float)
    model_used = Column(String)  # prophet, pytorch, scikit-learn
    features_used = Column(Text)  # JSON string of features
    created_at = Column(DateTime(timezone=True), server_default=func.now())
