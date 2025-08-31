import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

interface WeatherData {
  id: number;
  date: string;
  temperature_high: number;
  temperature_low: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
}

interface WeatherForecast {
  date: string;
  temperature_high: number;
  temperature_low: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  farming_recommendation: string;
}

const WeatherForecast: React.FC = () => {
  const { t } = useTranslation();
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [forecast, setForecast] = useState<WeatherForecast[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('7');

  useEffect(() => {
    fetchWeatherData();
    generateForecast();
  }, [selectedPeriod]);

  const fetchWeatherData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/weather/?limit=${selectedPeriod}`);
      setWeatherData(response.data);
    } catch (error) {
      console.error('Error fetching weather data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateForecast = () => {
    // Generate mock forecast data for demonstration
    const mockForecast: WeatherForecast[] = [];
    const today = new Date();
    
    for (let i = 1; i <= parseInt(selectedPeriod); i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const tempHigh = 25 + Math.random() * 10;
      const tempLow = 15 + Math.random() * 8;
      const humidity = 60 + Math.random() * 30;
      const rainfall = Math.random() * 20;
      const windSpeed = 5 + Math.random() * 15;
      
      let recommendation = '';
      if (tempHigh > 30) {
        recommendation = 'High temperature - Increase irrigation frequency';
      } else if (rainfall > 15) {
        recommendation = 'Heavy rainfall expected - Protect crops from waterlogging';
      } else if (humidity > 80) {
        recommendation = 'High humidity - Monitor for fungal diseases';
      } else {
        recommendation = 'Optimal conditions for tomato growth';
      }
      
      mockForecast.push({
        date: date.toISOString().split('T')[0],
        temperature_high: Math.round(tempHigh),
        temperature_low: Math.round(tempLow),
        humidity: Math.round(humidity),
        rainfall: Math.round(rainfall * 10) / 10,
        wind_speed: Math.round(windSpeed * 10) / 10,
        farming_recommendation: recommendation
      });
    }
    
    setForecast(mockForecast);
  };

  const getWeatherIcon = (temp: number, rainfall: number) => {
    if (rainfall > 10) return '🌧️';
    if (temp > 30) return '☀️';
    if (temp < 20) return '❄️';
    return '🌤️';
  };

  const getRecommendationColor = (recommendation: string) => {
    if (recommendation.includes('High temperature') || recommendation.includes('Heavy rainfall')) {
      return 'text-red-600 bg-red-50 border-red-200';
    } else if (recommendation.includes('High humidity')) {
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    }
    return 'text-green-600 bg-green-50 border-green-200';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">
          🌤️ {t('weather.title')}
        </h1>
        <p className="text-lg opacity-90">
          {t('weather.subtitle')}
        </p>
      </div>

      {/* Period Selector */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            📅 {t('weather.selectPeriod')}
          </h3>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7">7 Days</option>
            <option value="14">14 Days</option>
            <option value="30">30 Days</option>
          </select>
        </div>
      </div>

      {/* Current Weather Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {weatherData.slice(0, 4).map((weather, index) => (
          <div key={weather.id} className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl mb-2">
              {getWeatherIcon(weather.temperature_high, weather.rainfall)}
            </div>
            <p className="text-sm text-gray-600 mb-1">
              {new Date(weather.date).toLocaleDateString()}
            </p>
            <p className="text-lg font-semibold text-gray-900">
              {weather.temperature_high}°C / {weather.temperature_low}°C
            </p>
            <p className="text-sm text-gray-500">
              💧 {weather.humidity}% | 🌧️ {weather.rainfall}mm
            </p>
          </div>
        ))}
      </div>

      {/* Temperature Trends Chart */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          🌡️ {t('weather.temperatureTrends')}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={weatherData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="temperature_high" 
              stackId="1" 
              stroke="#ef4444" 
              fill="#fecaca" 
              name="High Temp (°C)" 
            />
            <Area 
              type="monotone" 
              dataKey="temperature_low" 
              stackId="1" 
              stroke="#3b82f6" 
              fill="#dbeafe" 
              name="Low Temp (°C)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Rainfall and Humidity Chart */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          💧 {t('weather.rainfallHumidity')}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weatherData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <Legend />
            <Bar dataKey="rainfall" fill="#8b5cf6" name="Rainfall (mm)" />
            <Bar dataKey="humidity" fill="#10b981" name="Humidity (%)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Weather Forecast */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          🔮 {t('weather.forecast')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {forecast.map((day, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-2xl">
                  {getWeatherIcon(day.temperature_high, day.rainfall)}
                </div>
                <span className="text-sm font-medium text-gray-600">
                  {day.date}
                </span>
              </div>
              
              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">High:</span>
                  <span className="font-medium">{day.temperature_high}°C</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Low:</span>
                  <span className="font-medium">{day.temperature_low}°C</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Humidity:</span>
                  <span className="font-medium">{day.humidity}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Rainfall:</span>
                  <span className="font-medium">{day.rainfall}mm</span>
                </div>
              </div>
              
              <div className={`text-xs p-2 rounded border ${getRecommendationColor(day.farming_recommendation)}`}>
                💡 {day.farming_recommendation}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Farming Recommendations */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          🚜 {t('weather.farmingRecommendations')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">🌱 {t('weather.planting')}</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• {t('weather.plantingTip1')}</li>
              <li>• {t('weather.plantingTip2')}</li>
              <li>• {t('weather.plantingTip3')}</li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">💧 {t('weather.irrigation')}</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• {t('weather.irrigationTip1')}</li>
              <li>• {t('weather.irrigationTip2')}</li>
              <li>• {t('weather.irrigationTip3')}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Weather Alerts */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          ⚠️ {t('weather.alerts')}
        </h3>
        <div className="space-y-3">
          {forecast.filter(day => 
            day.temperature_high > 30 || day.rainfall > 15 || day.humidity > 80
          ).map((day, index) => (
            <div key={index} className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="text-red-500 mr-3">⚠️</div>
              <div>
                <p className="text-sm font-medium text-red-800">
                  {day.date} - {day.farming_recommendation}
                </p>
                <p className="text-xs text-red-600">
                  Take necessary precautions for your tomato crops
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeatherForecast;
