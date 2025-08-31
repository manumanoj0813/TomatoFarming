from datetime import date
from typing import Dict, List, Optional

from pydantic import BaseModel, Field


class AdvisoryRequest(BaseModel):
	latitude: float = Field(..., ge=-90, le=90)
	longitude: float = Field(..., ge=-180, le=180)
	crop_stage: str = Field(..., description="e.g., nursery, vegetative, flowering, fruiting, harvest")
	date: date


class AdvisoryResponse(BaseModel):
	date: date
	crop_stage: str
	recommendations: List[str]


class WeatherForecastResponse(BaseModel):
	latitude: float
	longitude: float
	forecast: List[Dict[str, float]]


class AccountingTransaction(BaseModel):
	date: date
	type: str = Field(..., pattern="^(INCOME|EXPENSE)$")
	amount: float = Field(..., ge=0)
	description: Optional[str] = None
	crop_cycle_id: Optional[str] = None


class AccountingSummary(BaseModel):
	total_income: float
	total_expense: float
	net_profit: float


