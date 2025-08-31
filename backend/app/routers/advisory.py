from datetime import date
from typing import List

from fastapi import APIRouter, Query

from app.models.schemas import AdvisoryRequest, AdvisoryResponse, WeatherForecastResponse


router = APIRouter()


@router.post("/recommendations", response_model=AdvisoryResponse)
def get_recommendations(payload: AdvisoryRequest) -> AdvisoryResponse:
	# Placeholder logic for MVP; replace with real model/service calls
	recommendations: List[str] = []
	# Weather-aware advice
	recommendations.append(
		f"Field at ({payload.latitude:.4f}, {payload.longitude:.4f}): check rain probability before spraying."
	)
	# Soil guidance example
	recommendations.append(
		"Apply balanced NPK as per soil test; avoid over-irrigation during flowering."
	)
	# Pest/Disease risk
	recommendations.append(
		"Scout for Tuta absoluta and early blight; use yellow sticky traps and recommended IPM."
	)
	# Market signal
	recommendations.append(
		"Monitor mandi price trend; consider staggering harvest if prices soften next 3 days."
	)
	return AdvisoryResponse(
		date=payload.date,
		crop_stage=payload.crop_stage,
		recommendations=recommendations,
	)


@router.get("/weather/forecast", response_model=WeatherForecastResponse)
def get_weather_forecast(
	latitude: float = Query(..., ge=-90, le=90),
	longitude: float = Query(..., ge=-180, le=180),
	for_days: int = Query(3, ge=1, le=7),
) -> WeatherForecastResponse:
	# Static sample data for MVP wire-up
	forecast = [
		{"day": 1, "temp_c": 30.5, "precip_mm": 2.0, "rain_prob": 0.4},
		{"day": 2, "temp_c": 31.0, "precip_mm": 0.0, "rain_prob": 0.1},
		{"day": 3, "temp_c": 29.0, "precip_mm": 5.5, "rain_prob": 0.7},
	][:for_days]
	return WeatherForecastResponse(latitude=latitude, longitude=longitude, forecast=forecast)


