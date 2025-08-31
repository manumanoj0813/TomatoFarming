import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

interface CropSummary {
  total_crops: number;
  active_crops: number;
  harvested_crops: number;
  total_activities: number;
  total_cost: number;
}

interface WeatherData {
  id: number;
  date: string;
  temperature_high: number;
  temperature_low: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
}

const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const [cropSummary, setCropSummary] = useState<CropSummary | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [weatherRes, summaryRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/weather/`),
        axios.get(`${API_BASE_URL}/analytics/crop-summary`)
      ]);

      setWeatherData(weatherRes.data);
      setCropSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="professional-loading"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Professional Welcome Section */}
      <div className="professional-card">
        <div className="professional-section-header">
          🍅 {t('dashboard.welcome')} - AI-Powered Tomato Farming
        </div>
        <div className="professional-content">
          <h1 className="text-4xl font-bold text-gray-800 mb-4 text-center">
            {t('dashboard.welcome')} 🍅
          </h1>
          <p className="text-xl text-gray-600 text-center leading-relaxed">
            {t('dashboard.subtitle')}
          </p>
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Advanced AI models • Real-time Weather • Soil Analysis • Market Predictions
            </p>
          </div>
        </div>
      </div>

      {/* Professional Summary Stats */}
      <div className="professional-stats">
        <div className="professional-stat-card">
          <div className="flex items-center justify-center mb-4">
            <div className="p-4 rounded-full bg-blue-100">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              </svg>
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">{t('dashboard.totalCrops')}</p>
          <p className="text-3xl font-bold text-gray-800">{cropSummary?.total_crops || 0}</p>
        </div>

        <div className="professional-stat-card">
          <div className="flex items-center justify-center mb-4">
            <div className="p-4 rounded-full bg-green-100">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">{t('dashboard.activeCrops')}</p>
          <p className="text-3xl font-bold text-gray-800">{cropSummary?.active_crops || 0}</p>
        </div>

        <div className="professional-stat-card">
          <div className="flex items-center justify-center mb-4">
            <div className="p-4 rounded-full bg-yellow-100">
              <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">{t('dashboard.harvestedCrops')}</p>
          <p className="text-3xl font-bold text-gray-800">{cropSummary?.harvested_crops || 0}</p>
        </div>

        <div className="professional-stat-card">
          <div className="flex items-center justify-center mb-4">
            <div className="p-4 rounded-full bg-red-100">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">{t('dashboard.totalCost')}</p>
          <p className="text-3xl font-bold text-gray-800">₹{cropSummary?.total_cost || 0}</p>
        </div>
      </div>

      {/* Professional Charts Section */}
      <div className="professional-grid">
        {/* Weather Chart */}
        <div className="professional-card">
          <div className="professional-section-header">
            🌤️ Weather Trends
          </div>
          <div className="professional-content">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weatherData.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6b7280"
                  fontSize={12}
                />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="temperature_high" 
                  stroke="#dc2626" 
                  strokeWidth={3}
                  dot={{ fill: '#dc2626', strokeWidth: 2, r: 4 }}
                  name="High Temp (°C)"
                />
                <Line 
                  type="monotone" 
                  dataKey="temperature_low" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  name="Low Temp (°C)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rainfall Chart */}
        <div className="professional-card">
          <div className="professional-section-header">
            🌧️ Rainfall Analysis
          </div>
          <div className="professional-content">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={weatherData.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6b7280"
                  fontSize={12}
                />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="rainfall" 
                  stroke="#059669" 
                  fill="url(#rainfallGradient)"
                  strokeWidth={3}
                />
                <defs>
                  <linearGradient id="rainfallGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Professional AI Insights Section */}
      <div className="professional-card">
        <div className="professional-section-header">
          🤖 AI Insights & Recommendations
        </div>
        <div className="professional-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-green-50 to-blue-50 p-6 rounded-lg border border-green-200">
              <h3 className="text-xl font-bold text-green-800 mb-3">🌱 Soil Health</h3>
              <p className="text-green-700 mb-4">
                Based on recent soil analysis, your tomato plants need additional nitrogen. 
                Consider applying organic fertilizer within the next 3 days.
              </p>
              <button className="professional-btn">
                View Detailed Analysis
              </button>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-lg border border-blue-200">
              <h3 className="text-xl font-bold text-blue-800 mb-3">🌤️ Weather Alert</h3>
              <p className="text-blue-700 mb-4">
                Heavy rainfall expected in the next 48 hours. 
                Ensure proper drainage and consider delaying irrigation.
              </p>
              <button className="professional-btn">
                View Weather Forecast
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Professional Quick Actions */}
      <div className="professional-card">
        <div className="professional-section-header">
          ⚡ Quick Actions
        </div>
        <div className="professional-content">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="professional-btn w-full">
              📊 Add Crop Record
            </button>
            <button className="professional-btn w-full">
              🌤️ Check Weather
            </button>
            <button className="professional-btn w-full">
              🌱 Soil Test
            </button>
            <button className="professional-btn w-full">
              📈 Market Analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
