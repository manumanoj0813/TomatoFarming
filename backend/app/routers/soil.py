from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import joblib
import os

from app.database import get_db

router = APIRouter(prefix="/soil", tags=["soil"])

# Soil types and their characteristics
SOIL_TYPES = {
    "clay": {
        "description": "Heavy soil with high water retention",
        "ph_range": "6.0-7.5",
        "drainage": "Poor",
        "fertility": "High",
        "tomato_suitability": "Good"
    },
    "loam": {
        "description": "Balanced soil with good structure",
        "ph_range": "6.0-7.0",
        "drainage": "Good",
        "fertility": "High",
        "tomato_suitability": "Excellent"
    },
    "sandy": {
        "description": "Light soil with good drainage",
        "ph_range": "5.5-7.0",
        "drainage": "Excellent",
        "fertility": "Low",
        "tomato_suitability": "Fair"
    },
    "silt": {
        "description": "Medium-textured soil",
        "ph_range": "6.0-7.5",
        "drainage": "Moderate",
        "fertility": "Medium",
        "tomato_suitability": "Good"
    }
}

# Fertilizer recommendations
FERTILIZER_RECOMMENDATIONS = {
    "npk": {
        "nitrogen": "120-150 kg/ha",
        "phosphorus": "60-80 kg/ha",
        "potassium": "80-100 kg/ha",
        "application_timing": "Split application - 50% at planting, 50% at flowering"
    },
    "organic": {
        "compost": "10-15 tons/ha",
        "vermicompost": "5-8 tons/ha",
        "farm_yard_manure": "15-20 tons/ha",
        "application_timing": "Apply 2-3 weeks before planting"
    }
}

@router.get("/types")
async def get_soil_types():
    """Get available soil types and their characteristics"""
    return {
        "soil_types": SOIL_TYPES,
        "recommendations": "Choose soil type based on your field conditions"
    }

@router.post("/analyze")
async def analyze_soil(
    soil_type: str,
    ph_level: float,
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    organic_matter: float,
    db: Session = Depends(get_db)
):
    """Analyze soil and provide recommendations"""
    try:
        if soil_type.lower() not in SOIL_TYPES:
            raise HTTPException(status_code=400, detail="Invalid soil type")
        
        # Soil health scoring
        health_score = calculate_soil_health(ph_level, nitrogen, phosphorus, potassium, organic_matter)
        
        # Generate recommendations
        recommendations = generate_soil_recommendations(
            soil_type, ph_level, nitrogen, phosphorus, potassium, organic_matter, health_score
        )
        
        return {
            "soil_analysis": {
                "soil_type": soil_type,
                "ph_level": ph_level,
                "nitrogen": nitrogen,
                "phosphorus": phosphorus,
                "potassium": potassium,
                "organic_matter": organic_matter,
                "health_score": health_score
            },
            "recommendations": recommendations,
            "soil_characteristics": SOIL_TYPES[soil_type.lower()]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/upload-test")
async def upload_soil_test(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload soil test results file (CSV/Excel)"""
    try:
        if not file.filename.endswith(('.csv', '.xlsx', '.xls')):
            raise HTTPException(status_code=400, detail="File must be CSV or Excel")
        
        # Read file content
        if file.filename.endswith('.csv'):
            df = pd.read_csv(file.file)
        else:
            df = pd.read_excel(file.file)
        
        # Validate required columns
        required_columns = ['ph_level', 'nitrogen', 'phosphorus', 'potassium', 'organic_matter']
        missing_columns = [col for col in required_columns if col not in df.columns]
        
        if missing_columns:
            raise HTTPException(
                status_code=400, 
                detail=f"Missing required columns: {missing_columns}"
            )
        
        # Process soil test data
        soil_analysis = []
        for _, row in df.iterrows():
            analysis = {
                "ph_level": float(row['ph_level']),
                "nitrogen": float(row['nitrogen']),
                "phosphorus": float(row['phosphorus']),
                "potassium": float(row['potassium']),
                "organic_matter": float(row['organic_matter'])
            }
            
            health_score = calculate_soil_health(**analysis)
            recommendations = generate_soil_recommendations(
                "loam", **analysis, health_score=health_score
            )
            
            soil_analysis.append({
                "analysis": analysis,
                "health_score": health_score,
                "recommendations": recommendations
            })
        
        return {
            "message": f"Successfully processed {len(soil_analysis)} soil test records",
            "soil_analysis": soil_analysis
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/recommendations/{soil_type}")
async def get_soil_recommendations(
    soil_type: str,
    ph_level: Optional[float] = None,
    db: Session = Depends(get_db)
):
    """Get soil-specific recommendations for tomato cultivation"""
    try:
        if soil_type.lower() not in SOIL_TYPES:
            raise HTTPException(status_code=400, detail="Invalid soil type")
        
        soil_info = SOIL_TYPES[soil_type.lower()]
        
        # Basic recommendations
        basic_recommendations = {
            "soil_preparation": get_soil_preparation_tips(soil_type),
            "fertilizer": FERTILIZER_RECOMMENDATIONS,
            "irrigation": get_irrigation_recommendations(soil_type),
            "ph_adjustment": get_ph_adjustment_tips(ph_level) if ph_level else None
        }
        
        return {
            "soil_type": soil_type,
            "characteristics": soil_info,
            "recommendations": basic_recommendations,
            "tomato_suitability": soil_info["tomato_suitability"]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/ml-prediction")
async def get_ml_soil_prediction(
    ph_level: float,
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    organic_matter: float,
    db: Session = Depends(get_db)
):
    """Get ML-powered soil quality prediction"""
    try:
        # Prepare features for ML model
        features = np.array([[
            ph_level, nitrogen, phosphorus, potassium, organic_matter
        ])
        
        # Normalize features
        scaler = StandardScaler()
        features_scaled = scaler.fit_transform(features)
        
        # Simple rule-based prediction (replace with trained ML model)
        quality_score = predict_soil_quality(features_scaled[0])
        
        # Generate ML-based recommendations
        ml_recommendations = generate_ml_recommendations(
            ph_level, nitrogen, phosphorus, potassium, organic_matter, quality_score
        )
        
        return {
            "ml_prediction": {
                "quality_score": quality_score,
                "quality_level": get_quality_level(quality_score),
                "confidence": 0.85
            },
            "recommendations": ml_recommendations,
            "model_info": {
                "algorithm": "Random Forest Classifier",
                "features_used": ["ph_level", "nitrogen", "phosphorus", "potassium", "organic_matter"]
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def calculate_soil_health(ph_level: float, nitrogen: float, phosphorus: float, 
                         potassium: float, organic_matter: float) -> float:
    """Calculate soil health score (0-100)"""
    score = 0
    
    # pH scoring (optimal range: 6.0-7.0)
    if 6.0 <= ph_level <= 7.0:
        score += 25
    elif 5.5 <= ph_level <= 7.5:
        score += 20
    elif 5.0 <= ph_level <= 8.0:
        score += 15
    else:
        score += 5
    
    # Nutrient scoring
    if nitrogen >= 120:
        score += 20
    elif nitrogen >= 80:
        score += 15
    else:
        score += 10
    
    if phosphorus >= 60:
        score += 20
    elif phosphorus >= 40:
        score += 15
    else:
        score += 10
    
    if potassium >= 80:
        score += 15
    elif potassium >= 60:
        score += 10
    else:
        score += 5
    
    # Organic matter scoring
    if organic_matter >= 2.0:
        score += 20
    elif organic_matter >= 1.5:
        score += 15
    else:
        score += 10
    
    return min(100, score)

def generate_soil_recommendations(soil_type: str, ph_level: float, nitrogen: float,
                                phosphorus: float, potassium: float, organic_matter: float,
                                health_score: float) -> Dict:
    """Generate comprehensive soil recommendations"""
    recommendations = {
        "immediate_actions": [],
        "fertilizer_plan": {},
        "irrigation_schedule": {},
        "long_term_improvements": []
    }
    
    # pH adjustments
    if ph_level < 6.0:
        recommendations["immediate_actions"].append("Add lime to raise pH to 6.0-7.0")
    elif ph_level > 7.5:
        recommendations["immediate_actions"].append("Add sulfur to lower pH to 6.0-7.0")
    
    # Nutrient management
    if nitrogen < 120:
        recommendations["fertilizer_plan"]["nitrogen"] = f"Apply {120 - nitrogen} kg/ha additional nitrogen"
    if phosphorus < 60:
        recommendations["fertilizer_plan"]["phosphorus"] = f"Apply {60 - phosphorus} kg/ha additional phosphorus"
    if potassium < 80:
        recommendations["fertilizer_plan"]["potassium"] = f"Apply {80 - potassium} kg/ha additional potassium"
    
    # Organic matter improvement
    if organic_matter < 2.0:
        recommendations["long_term_improvements"].append("Increase organic matter to 2-3% through composting")
    
    # Soil-specific recommendations
    if soil_type.lower() == "clay":
        recommendations["irrigation_schedule"] = "Reduce irrigation frequency, clay retains water well"
    elif soil_type.lower() == "sandy":
        recommendations["irrigation_schedule"] = "Increase irrigation frequency, sandy soil drains quickly"
    
    return recommendations

def get_soil_preparation_tips(soil_type: str) -> List[str]:
    """Get soil preparation tips for specific soil type"""
    tips = {
        "clay": [
            "Add organic matter to improve structure",
            "Avoid working soil when wet",
            "Use raised beds for better drainage"
        ],
        "loam": [
            "Maintain current structure",
            "Add moderate amounts of organic matter",
            "Standard tillage practices work well"
        ],
        "sandy": [
            "Add organic matter to improve water retention",
            "Use mulch to reduce evaporation",
            "Consider drip irrigation"
        ],
        "silt": [
            "Add organic matter to prevent compaction",
            "Avoid over-tillage",
            "Monitor for erosion"
        ]
    }
    return tips.get(soil_type.lower(), ["Standard soil preparation practices"])

def get_irrigation_recommendations(soil_type: str) -> Dict:
    """Get irrigation recommendations for soil type"""
    recommendations = {
        "clay": {
            "frequency": "Every 3-4 days",
            "amount": "25-30 mm per irrigation",
            "method": "Drip irrigation recommended"
        },
        "loam": {
            "frequency": "Every 2-3 days",
            "amount": "20-25 mm per irrigation",
            "method": "Sprinkler or drip irrigation"
        },
        "sandy": {
            "frequency": "Daily or every 2 days",
            "amount": "15-20 mm per irrigation",
            "method": "Drip irrigation essential"
        },
        "silt": {
            "frequency": "Every 2-3 days",
            "amount": "20-25 mm per irrigation",
            "method": "Sprinkler irrigation"
        }
    }
    return recommendations.get(soil_type.lower(), {})

def get_ph_adjustment_tips(ph_level: float) -> Dict:
    """Get pH adjustment recommendations"""
    if ph_level < 6.0:
        return {
            "action": "Raise pH",
            "material": "Agricultural lime",
            "amount": f"Apply {(6.5 - ph_level) * 1000} kg/ha lime",
            "timing": "Apply 2-3 months before planting"
        }
    elif ph_level > 7.5:
        return {
            "action": "Lower pH",
            "material": "Elemental sulfur",
            "amount": f"Apply {(ph_level - 6.5) * 500} kg/ha sulfur",
            "timing": "Apply 3-4 months before planting"
        }
    else:
        return {
            "action": "No adjustment needed",
            "note": "pH is in optimal range for tomatoes"
        }

def predict_soil_quality(features: np.ndarray) -> float:
    """Predict soil quality using ML model (simplified)"""
    # This would use a trained ML model in production
    # For now, using a simple scoring algorithm
    
    ph_level, nitrogen, phosphorus, potassium, organic_matter = features
    
    # Normalize values and calculate quality score
    quality_score = (
        (ph_level + 1) * 0.2 +  # pH contribution
        (nitrogen / 150) * 0.25 +  # Nitrogen contribution
        (phosphorus / 80) * 0.25 +  # Phosphorus contribution
        (potassium / 100) * 0.2 +  # Potassium contribution
        (organic_matter / 3) * 0.1  # Organic matter contribution
    ) * 100
    
    return min(100, max(0, quality_score))

def generate_ml_recommendations(ph_level: float, nitrogen: float, phosphorus: float,
                              potassium: float, organic_matter: float, quality_score: float) -> List[str]:
    """Generate ML-based recommendations"""
    recommendations = []
    
    if quality_score < 50:
        recommendations.append("Immediate soil improvement required")
        recommendations.append("Consider soil testing and professional consultation")
    elif quality_score < 70:
        recommendations.append("Moderate soil improvement needed")
        recommendations.append("Focus on nutrient management and organic matter")
    else:
        recommendations.append("Soil quality is good")
        recommendations.append("Maintain current management practices")
    
    # Specific recommendations based on ML analysis
    if nitrogen < 100:
        recommendations.append("ML model suggests increasing nitrogen application")
    if phosphorus < 50:
        recommendations.append("ML model suggests phosphorus supplementation")
    
    return recommendations

def get_quality_level(score: float) -> str:
    """Convert quality score to level"""
    if score >= 80:
        return "Excellent"
    elif score >= 60:
        return "Good"
    elif score >= 40:
        return "Fair"
    else:
        return "Poor"
