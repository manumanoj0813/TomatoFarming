# 🍅 Tomato Farming AI Platform

A comprehensive AI-powered tomato farming management system with ML predictions, weather forecasting, market analysis, and multilingual support.

## 🌟 Features

### 1️⃣ Weather Forecasting (Tomato Cultivation Guidance)
- **Frontend**: Daily/weekly weather forecasts with interactive charts (Recharts)
- **Backend**: OpenWeatherMap API integration with Facebook Prophet forecasting
- **AI Layer**: ML models for rainfall/temperature trend prediction
- **Farmer-friendly UI**: Icons for sun, rain, temperature with cultivation recommendations

### 2️⃣ Soil-Specific Guidance
- **Frontend**: Soil type selection and test data upload forms
- **Backend**: PostgreSQL storage with rule-based + ML recommendation engine
- **AI Layer**: Classification models for soil-tomato suitability
- **Multilingual**: Hindi, Telugu, Tamil support via react-i18next

### 3️⃣ Pest & Disease Risk Prediction
- **Frontend**: Image upload interface for leaf analysis
- **Backend**: Image processing API with AI model integration
- **AI Layer**: CNN models (PyTorch) trained on tomato disease datasets
- **Risk Dashboard**: Probability indicators (low/medium/high) with treatment advice

### 4️⃣ Market Price Prediction & Trends
- **Frontend**: Interactive price charts with market filtering
- **Backend**: Agmarknet API integration with time-series ML models
- **AI Layer**: Prophet, ARIMA, and LSTM for future price prediction
- **Market Comparison**: Cross-market analysis and best selling/buying recommendations

### 5️⃣ Planting & Harvest Guidance (Decision Support System)
- **Frontend**: Personalized dashboard with planting/harvest recommendations
- **Backend**: Multi-factor AI models combining soil, weather, and market data
- **AI Layer**: Decision Trees and Random Forest for optimal timing
- **Multilingual Support**: Local language recommendations (Hindi/Telugu/Tamil)

### 6️⃣ Communication Layer (SMS, IVR, Alerts)
- **SMS**: Weather warnings, harvest reminders via Twilio/MSG91
- **IVR**: Automated voice calls with farming recommendations
- **Backend**: Bulk alert management and scheduling
- **Integration**: Admin dashboard for communication management

## 🏗️ Architecture

### Frontend (React + TypeScript)
```
frontend/
├── src/
│   ├── components/
│   │   ├── Dashboard.tsx          # Main dashboard
│   │   ├── WeatherForecast.tsx    # Weather forecasting
│   │   ├── SoilGuidance.tsx       # Soil analysis & recommendations
│   │   ├── PestPrediction.tsx     # Disease detection
│   │   ├── MarketAnalysis.tsx     # Price trends & predictions
│   │   ├── CropManagement.tsx     # Crop lifecycle management
│   │   └── CommunicationCenter.tsx # SMS/IVR management
│   ├── i18n/                      # Internationalization
│   └── App.tsx                    # Main application
```

### Backend (FastAPI + Python)
```
backend/
├── app/
│   ├── routers/
│   │   ├── weather.py             # Weather API & forecasting
│   │   ├── market.py              # Market data & predictions
│   │   ├── soil.py                # Soil analysis & guidance
│   │   ├── advisory.py            # General farming advice
│   │   └── accounting.py          # Financial tracking
│   ├── ai_models.py               # ML model management
│   ├── database.py                # Database models & connection
│   └── main.py                    # FastAPI application
```

### AI/ML Stack
- **Scikit-learn**: Random Forest, classification models
- **PyTorch**: CNN for disease detection, neural networks
- **Facebook Prophet**: Time-series forecasting
- **TensorFlow**: Alternative ML framework support

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL 12+
- Redis (optional)

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env with your API keys

# Run database migrations
alembic upgrade head

# Start the server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Database Setup
```sql
-- Create database
CREATE DATABASE tomato_farming;

-- Run migrations
alembic upgrade head
```

## 🔧 Configuration

### Environment Variables
```bash
# Required API Keys
OPENWEATHER_API_KEY=your_key_here
TWILIO_ACCOUNT_SID=your_sid_here
TWILIO_AUTH_TOKEN=your_token_here

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/tomato_farming

# AI Models
MODEL_STORAGE_PATH=./models
```

### API Endpoints
- **Weather**: `/weather/forecast/{city}`, `/weather/forecast-ai/{city}`
- **Market**: `/market/prices/{market}`, `/market/prediction/{market}`
- **Soil**: `/soil/analyze`, `/soil/recommendations/{soil_type}`
- **Crops**: `/crops/`, `/farming-records/`
- **Communication**: `/communication/sms`, `/communication/ivr`

## 📊 Data Models

### Core Entities
- **Crop**: Tomato variety, planting dates, area, status
- **WeatherData**: Temperature, humidity, rainfall, wind speed
- **FarmingRecord**: Activities, costs, notes, timestamps
- **Prediction**: AI model outputs, confidence scores
- **SoilProfile**: Soil type, nutrients, pH levels

### AI Model Storage
- Trained models saved to `./models/`
- Model performance metrics tracked
- Automatic retraining schedules
- Version control for model updates

## 🌐 Internationalization

### Supported Languages
- **English**: Primary language
- **Hindi**: हिंदी
- **Telugu**: తెలుగు
- **Tamil**: தமிழ்

### Translation Files
```
frontend/src/i18n/locales/
├── en.json      # English
├── hi.json      # Hindi
├── te.json      # Telugu
└── ta.json      # Tamil
```

## 🔒 Security Features

- JWT authentication for API access
- CORS configuration for frontend-backend communication
- Input validation and sanitization
- Rate limiting for API endpoints
- Secure storage of API keys

## 📈 Performance & Scalability

- **Database**: PostgreSQL with connection pooling
- **Caching**: Redis for frequently accessed data
- **Async Processing**: FastAPI async endpoints
- **Model Caching**: ML model caching and lazy loading
- **Horizontal Scaling**: Docker containerization ready

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🚢 Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build individual containers
docker build -t tomato-farming-backend ./backend
docker build -t tomato-farming-frontend ./frontend
```

### Production Considerations
- Use production-grade database (AWS RDS, Google Cloud SQL)
- Implement proper logging and monitoring
- Set up CI/CD pipelines
- Use CDN for frontend assets
- Implement health checks and auto-scaling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Wiki](https://github.com/your-repo/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Email**: support@tomatofarming.ai

## 🙏 Acknowledgments

- OpenWeatherMap for weather data
- Twilio for communication services
- Facebook Prophet for time-series forecasting
- Scikit-learn and PyTorch communities

---

**Built with ❤️ for farmers by AI enthusiasts**
