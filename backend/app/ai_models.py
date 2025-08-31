import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
import torch
import torch.nn as nn
from prophet import Prophet
import json
from typing import Dict, List, Tuple
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class PyTorchModel(nn.Module):
    def __init__(self, input_size: int, hidden_size: int = 64):
        super(PyTorchModel, self).__init__()
        self.layer1 = nn.Linear(input_size, hidden_size)
        self.layer2 = nn.Linear(hidden_size, hidden_size // 2)
        self.layer3 = nn.Linear(hidden_size // 2, 1)
        self.relu = nn.ReLU()
        self.dropout = nn.Dropout(0.2)
        
    def forward(self, x):
        x = self.relu(self.layer1(x))
        x = self.dropout(x)
        x = self.relu(self.layer2(x))
        x = self.dropout(x)
        x = self.layer3(x)
        return x

class AIModelManager:
    def __init__(self):
        self.scikit_model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.pytorch_model = None
        self.prophet_model = Prophet()
        self.scaler = StandardScaler()
        self.is_trained = False
        
    def prepare_features(self, data: pd.DataFrame) -> np.ndarray:
        """Prepare features for ML models"""
        # Convert categorical variables to numerical
        if 'crop_name' in data.columns:
            data['crop_name_encoded'] = pd.Categorical(data['crop_name']).codes
        if 'activity_type' in data.columns:
            data['activity_type_encoded'] = pd.Categorical(data['activity_type']).codes
            
        # Select numerical features
        feature_columns = [
            'temperature_high', 'temperature_low', 'humidity', 
            'rainfall', 'wind_speed', 'area_hectares'
        ]
        
        # Add encoded categorical features if they exist
        if 'crop_name_encoded' in data.columns:
            feature_columns.append('crop_name_encoded')
        if 'activity_type_encoded' in data.columns:
            feature_columns.append('activity_type_encoded')
            
        features = data[feature_columns].fillna(0)
        return self.scaler.fit_transform(features)
    
    def train_scikit_model(self, data: pd.DataFrame, target: str):
        """Train Scikit-learn Random Forest model"""
        try:
            features = self.prepare_features(data)
            targets = data[target].fillna(0)
            
            X_train, X_test, y_train, y_test = train_test_split(
                features, targets, test_size=0.2, random_state=42
            )
            
            self.scikit_model.fit(X_train, y_train)
            y_pred = self.scikit_model.predict(X_test)
            
            mse = mean_squared_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)
            
            logger.info(f"Scikit-learn model trained. MSE: {mse:.4f}, R²: {r2:.4f}")
            self.is_trained = True
            
            return {"mse": mse, "r2": r2, "feature_importance": dict(zip(
                self.scikit_model.feature_names_in_, 
                self.scikit_model.feature_importances_
            ))}
            
        except Exception as e:
            logger.error(f"Error training Scikit-learn model: {e}")
            return None
    
    def train_pytorch_model(self, data: pd.DataFrame, target: str, epochs: int = 100):
        """Train PyTorch neural network model"""
        try:
            features = self.prepare_features(data)
            targets = data[target].fillna(0).values.astype(np.float32)
            
            X_train, X_test, y_train, y_test = train_test_split(
                features, targets, test_size=0.2, random_state=42
            )
            
            # Convert to PyTorch tensors
            X_train_tensor = torch.FloatTensor(X_train)
            y_train_tensor = torch.FloatTensor(y_train).reshape(-1, 1)
            X_test_tensor = torch.FloatTensor(X_test)
            y_test_tensor = torch.FloatTensor(y_test).reshape(-1, 1)
            
            # Initialize model
            input_size = features.shape[1]
            self.pytorch_model = PyTorchModel(input_size)
            
            # Training setup
            criterion = nn.MSELoss()
            optimizer = torch.optim.Adam(self.pytorch_model.parameters(), lr=0.001)
            
            # Training loop
            for epoch in range(epochs):
                optimizer.zero_grad()
                outputs = self.pytorch_model(X_train_tensor)
                loss = criterion(outputs, y_train_tensor)
                loss.backward()
                optimizer.step()
                
                if epoch % 20 == 0:
                    logger.info(f"Epoch {epoch}, Loss: {loss.item():.4f}")
            
            # Evaluation
            self.pytorch_model.eval()
            with torch.no_grad():
                y_pred = self.pytorch_model(X_test_tensor)
                mse = mean_squared_error(y_test_tensor.numpy(), y_pred.numpy())
                r2 = r2_score(y_test_tensor.numpy(), y_pred.numpy())
            
            logger.info(f"PyTorch model trained. MSE: {mse:.4f}, R²: {r2:.4f}")
            return {"mse": mse, "r2": r2}
            
        except Exception as e:
            logger.error(f"Error training PyTorch model: {e}")
            return None
    
    def train_prophet_model(self, data: pd.DataFrame, date_col: str, target: str):
        """Train Prophet time series model"""
        try:
            # Prepare data for Prophet (requires 'ds' and 'y' columns)
            prophet_data = data[[date_col, target]].copy()
            prophet_data.columns = ['ds', 'y']
            prophet_data['ds'] = pd.to_datetime(prophet_data['ds'])
            prophet_data = prophet_data.sort_values('ds')
            
            # Train Prophet model
            self.prophet_model.fit(prophet_data)
            logger.info("Prophet model trained successfully")
            return True
            
        except Exception as e:
            logger.error(f"Error training Prophet model: {e}")
            return False
    
    def predict_yield(self, features: Dict, model_type: str = "scikit") -> Dict:
        """Make yield predictions using specified model"""
        if not self.is_trained:
            return {"error": "Models not trained yet"}
        
        try:
            if model_type == "scikit":
                # Prepare features for prediction
                feature_df = pd.DataFrame([features])
                prepared_features = self.prepare_features(feature_df)
                prediction = self.scikit_model.predict(prepared_features)[0]
                confidence = 0.85  # Placeholder confidence score
                
            elif model_type == "pytorch" and self.pytorch_model:
                feature_df = pd.DataFrame([features])
                prepared_features = self.prepare_features(feature_df)
                features_tensor = torch.FloatTensor(prepared_features)
                
                self.pytorch_model.eval()
                with torch.no_grad():
                    prediction = self.pytorch_model(features_tensor).item()
                confidence = 0.80  # Placeholder confidence score
                
            elif model_type == "prophet":
                # Prophet requires future dates for prediction
                future_dates = pd.DataFrame({
                    'ds': pd.date_range(start=pd.Timestamp.now(), periods=30, freq='D')
                })
                forecast = self.prophet_model.predict(future_dates)
                prediction = forecast['yhat'].mean()
                confidence = 0.75  # Placeholder confidence score
                
            else:
                return {"error": f"Model type {model_type} not available"}
            
            return {
                "predicted_yield": float(prediction),
                "confidence_score": confidence,
                "model_used": model_type,
                "features_used": json.dumps(features)
            }
            
        except Exception as e:
            logger.error(f"Error making prediction: {e}")
            return {"error": str(e)}
    
    def get_model_performance(self) -> Dict:
        """Get performance metrics for all trained models"""
        performance = {
            "scikit_learn": {"trained": self.is_trained},
            "pytorch": {"trained": self.pytorch_model is not None},
            "prophet": {"trained": hasattr(self.prophet_model, 'params')}
        }
        return performance
