import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface MarketPrice {
  date: string;
  price: number;
  market: string;
  variety: string;
  quality: string;
}

interface PricePrediction {
  date: string;
  predicted_price: number;
  confidence: number;
  factors: string[];
}

const MarketAnalysis: React.FC = () => {
  const { t } = useTranslation();
  const [selectedMarket, setSelectedMarket] = useState('all');
  const [selectedVariety, setSelectedVariety] = useState('all');
  const [timeRange, setTimeRange] = useState('30');
  const [marketData, setMarketData] = useState<MarketPrice[]>([]);
  const [predictions, setPredictions] = useState<PricePrediction[]>([]);

  useEffect(() => {
    generateMockData();
    generatePredictions();
  }, [timeRange]);

  const generateMockData = () => {
    const mockData: MarketPrice[] = [];
    const markets = ['Mumbai APMC', 'Delhi Azadpur', 'Bangalore KR Market', 'Chennai Koyambedu'];
    const varieties = ['Hybrid', 'Local', 'Cherry', 'Roma'];
    const qualities = ['Grade A', 'Grade B', 'Grade C'];
    
    const today = new Date();
    for (let i = parseInt(timeRange); i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      
      markets.forEach(market => {
        varieties.forEach(variety => {
          qualities.forEach(quality => {
            const basePrice = 20 + Math.random() * 30;
            const seasonalFactor = 1 + 0.3 * Math.sin((i / 30) * Math.PI);
            const qualityFactor = quality === 'Grade A' ? 1.2 : quality === 'Grade B' ? 1.0 : 0.8;
            
            mockData.push({
              date: date.toISOString().split('T')[0],
              price: Math.round(basePrice * seasonalFactor * qualityFactor * 10) / 10,
              market,
              variety,
              quality
            });
          });
        });
      });
    }
    
    setMarketData(mockData);
  };

  const generatePredictions = () => {
    const mockPredictions: PricePrediction[] = [];
    const today = new Date();
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const basePrice = 25 + Math.random() * 20;
      const trendFactor = 1 + (i * 0.02);
      const seasonalFactor = 1 + 0.2 * Math.sin((i / 14) * Math.PI);
      
      mockPredictions.push({
        date: date.toISOString().split('T')[0],
        predicted_price: Math.round(basePrice * trendFactor * seasonalFactor * 10) / 10,
        confidence: Math.max(60, 95 - (i * 2)),
        factors: [
          'Seasonal demand patterns',
          'Supply chain conditions',
          'Weather forecasts',
          'Historical trends'
        ]
      });
    }
    
    setPredictions(mockPredictions);
  };

  const getFilteredData = () => {
    let filtered = marketData;
    
    if (selectedMarket !== 'all') {
      filtered = filtered.filter(item => item.market === selectedMarket);
    }
    
    if (selectedVariety !== 'all') {
      filtered = filtered.filter(item => item.variety === selectedVariety);
    }
    
    return filtered;
  };

  const getAveragePrice = (data: MarketPrice[]) => {
    if (data.length === 0) return 0;
    const total = data.reduce((sum, item) => sum + item.price, 0);
    return Math.round(total / data.length * 10) / 10;
  };

  const getPriceTrend = (data: MarketPrice[]) => {
    if (data.length < 2) return 0;
    const recent = data.slice(-7);
    const older = data.slice(-14, -7);
    
    if (older.length === 0) return 0;
    
    const recentAvg = getAveragePrice(recent);
    const olderAvg = getAveragePrice(older);
    
    return Math.round(((recentAvg - olderAvg) / olderAvg) * 100 * 10) / 10;
  };

  const markets = ['all', 'Mumbai APMC', 'Delhi Azadpur', 'Bangalore KR Market', 'Chennai Koyambedu'];
  const varieties = ['all', 'Hybrid', 'Local', 'Cherry', 'Roma'];

  const filteredData = getFilteredData();
  const averagePrice = getAveragePrice(filteredData);
  const priceTrend = getPriceTrend(filteredData);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">
          📈 {t('market.title')}
        </h1>
        <p className="text-lg opacity-90">
          {t('market.subtitle')}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📍 {t('market.selectMarket')}
            </label>
            <select
              value={selectedMarket}
              onChange={(e) => setSelectedMarket(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {markets.map(market => (
                <option key={market} value={market}>
                  {market === 'all' ? t('market.allMarkets') : market}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🍅 {t('market.selectVariety')}
            </label>
            <select
              value={selectedVariety}
              onChange={(e) => setSelectedVariety(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {varieties.map(variety => (
                <option key={variety} value={variety}>
                  {variety === 'all' ? t('market.allVarieties') : variety}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📅 {t('market.timeRange')}
            </label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="7">7 {t('market.days')}</option>
              <option value="30">30 {t('market.days')}</option>
              <option value="90">90 {t('market.days')}</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                generateMockData();
                generatePredictions();
              }}
              className="w-full bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors"
            >
              🔄 {t('market.refresh')}
            </button>
          </div>
        </div>
      </div>

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('market.averagePrice')}</p>
              <p className="text-2xl font-semibold text-gray-900">₹{averagePrice}/kg</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('market.priceTrend')}</p>
              <p className={`text-2xl font-semibold ${priceTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {priceTrend >= 0 ? '+' : ''}{priceTrend}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{t('market.dataPoints')}</p>
              <p className="text-2xl font-semibold text-gray-900">{filteredData.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Price Trends Chart */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          📊 {t('market.priceTrends')}
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={filteredData.slice(-parseInt(timeRange))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString()}
              formatter={(value: number) => [`₹${value}/kg`, t('market.price')]}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#8b5cf6" 
              fill="#ede9fe" 
              name={t('market.pricePerKg')}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Market Comparison */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          🏪 {t('market.marketComparison')}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={markets.filter(m => m !== 'all').map(market => ({
            market,
            averagePrice: getAveragePrice(marketData.filter(item => item.market === market))
          }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="market" />
            <YAxis />
            <Tooltip formatter={(value: number) => [`₹${value}/kg`, t('market.averagePrice')]} />
            <Bar dataKey="averagePrice" fill="#8b5cf6" name={t('market.averagePrice')} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* AI Price Predictions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          🤖 {t('market.aiPredictions')}
        </h3>
        
        <div className="mb-6">
          <p className="text-gray-600 mb-4">
            {t('market.predictionDescription')}
          </p>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={predictions}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString()}
              formatter={(value: number) => [`₹${value}/kg`, t('market.predictedPrice')]}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="predicted_price" 
              stroke="#10b981" 
              strokeWidth={3}
              name={t('market.predictedPrice')}
            />
          </LineChart>
        </ResponsiveContainer>

        {/* Prediction Factors */}
        <div className="mt-6">
          <h4 className="font-medium text-gray-900 mb-3">
            🔍 {t('market.predictionFactors')}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {predictions[0]?.factors.map((factor, index) => (
              <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-700">{factor}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Market Insights */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          💡 {t('market.insights')}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">📈 {t('market.currentTrends')}</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• {t('market.trend1')}</li>
              <li>• {t('market.trend2')}</li>
              <li>• {t('market.trend3')}</li>
              <li>• {t('market.trend4')}</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-3">🎯 {t('market.recommendations')}</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• {t('market.recommendation1')}</li>
              <li>• {t('market.recommendation2')}</li>
              <li>• {t('market.recommendation3')}</li>
              <li>• {t('market.recommendation4')}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recent Price Updates */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          📰 {t('market.recentUpdates')}
        </h3>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('market.date')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('market.market')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('market.variety')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('market.quality')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('market.price')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.slice(-10).reverse().map((item, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(item.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.market}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.variety}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.quality}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ₹{item.price}/kg
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MarketAnalysis;
