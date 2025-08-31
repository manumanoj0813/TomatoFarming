import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import WeatherForecast from './components/WeatherForecast';
import SoilGuidance from './components/SoilGuidance';
import PestPrediction from './components/PestPrediction';
import MarketAnalysis from './components/MarketAnalysis';
import CommunicationCenter from './components/CommunicationCenter';
import CropManagement from './components/CropManagement';
import './App.css';

function App() {
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState('en');

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setCurrentLanguage(lng);
  };

  return (
    <Router>
      <div className="tomato-farming-bg">
        {/* Professional Header - ENLARGED */}
        <header className="professional-header">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
            <div className="flex justify-between items-center py-8">
              <div className="flex items-center space-x-8">
                <div className="tomato-icon">🍅</div>
                <div>
                  <h1 className="text-4xl font-bold text-white drop-shadow-lg">
                    {t('app.title')}
                  </h1>
                  <p className="text-xl text-green-100 font-medium">
                    {t('app.subtitle')}
                  </p>
                </div>
              </div>
              
              {/* Language Selector - ENLARGED */}
              <div className="flex items-center space-x-6">
                <select
                  value={currentLanguage}
                  onChange={(e) => changeLanguage(e.target.value)}
                  className="px-6 py-3 bg-white/25 backdrop-blur-sm border-2 border-white/40 rounded-xl text-white font-semibold text-lg focus:outline-none focus:ring-4 focus:ring-white/50 focus:border-white/60 transition-all duration-300"
                >
                  <option value="en" className="text-gray-800">English</option>
                  <option value="hi" className="text-gray-800">हिंदी</option>
                  <option value="te" className="text-gray-800">తెలుగు</option>
                  <option value="ta" className="text-gray-800">தமிழ்</option>
                </select>
              </div>
            </div>
          </div>
        </header>

        {/* Professional Navigation - ENLARGED */}
        <nav className="professional-nav">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
            <div className="flex justify-center items-center space-x-10 overflow-x-auto py-6">
              <Link
                to="/"
                className="flex items-center px-6 py-4 text-lg font-bold text-white hover:text-green-200 hover:bg-white/15 rounded-xl transition-all duration-300 text-center min-w-[140px] justify-center"
              >
                <div className="mr-3 text-2xl">📊</div>
                {t('nav.dashboard')}
              </Link>
              <Link
                to="/weather"
                className="flex items-center px-6 py-4 text-lg font-bold text-white hover:text-green-200 hover:bg-white/15 rounded-xl transition-all duration-300 text-center min-w-[140px] justify-center"
              >
                <div className="mr-3 text-2xl">🌤️</div>
                {t('nav.weather')}
              </Link>
              <Link
                to="/soil"
                className="flex items-center px-6 py-4 text-lg font-bold text-white hover:text-green-200 hover:bg-white/15 rounded-xl transition-all duration-300 text-center min-w-[140px] justify-center"
              >
                <div className="mr-3 text-2xl">🌱</div>
                {t('nav.soil')}
              </Link>
              <Link
                to="/pest"
                className="flex items-center px-6 py-4 text-lg font-bold text-white hover:text-green-200 hover:bg-white/15 rounded-xl transition-all duration-300 text-center min-w-[140px] justify-center"
              >
                <div className="mr-3 text-2xl">🐛</div>
                {t('nav.pest')}
              </Link>
              <Link
                to="/market"
                className="flex items-center px-6 py-4 text-lg font-bold text-white hover:text-green-200 hover:bg-white/15 rounded-xl transition-all duration-300 text-center min-w-[140px] justify-center"
              >
                <div className="mr-3 text-2xl">📈</div>
                {t('nav.market')}
              </Link>
              <Link
                to="/crops"
                className="flex items-center px-6 py-4 text-lg font-bold text-white hover:text-green-200 hover:bg-white/15 rounded-xl transition-all duration-300 text-center min-w-[140px] justify-center"
              >
                <div className="mr-3 text-2xl">🚜</div>
                {t('nav.crops')}
              </Link>
              <Link
                to="/communication"
                className="flex items-center px-6 py-4 text-lg font-bold text-white hover:text-green-200 hover:bg-white/15 rounded-xl transition-all duration-300 text-center min-w-[140px] justify-center"
              >
                <div className="mr-3 text-2xl">📞</div>
                {t('nav.communication')}
              </Link>
            </div>
          </div>
        </nav>

        {/* Main Content Area - ENLARGED */}
        <main className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-10">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/weather" element={<WeatherForecast />} />
            <Route path="/soil" element={<SoilGuidance />} />
            <Route path="/pest" element={<PestPrediction />} />
            <Route path="/market" element={<MarketAnalysis />} />
            <Route path="/crops" element={<CropManagement />} />
            <Route path="/communication" element={<CommunicationCenter />} />
          </Routes>
        </main>

        {/* Professional Footer - ENLARGED */}
        <footer className="professional-footer">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div>
                <h3 className="text-2xl font-bold text-white mb-6">🍅 Tomato Farming AI</h3>
                <p className="text-lg text-gray-300 leading-relaxed">
                  Advanced AI-powered farming management system for optimal tomato cultivation.
                </p>
              </div>
              <div>
                <h4 className="text-xl font-semibold text-white mb-6">Quick Links</h4>
                <ul className="space-y-3 text-lg text-gray-300">
                  <li><Link to="/" className="hover:text-white transition-colors">Dashboard</Link></li>
                  <li><Link to="/weather" className="hover:text-white transition-colors">Weather</Link></li>
                  <li><Link to="/soil" className="hover:text-white transition-colors">Soil Analysis</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="text-xl font-semibold text-white mb-6">Contact</h4>
                <p className="text-lg text-gray-300 leading-relaxed">
                  Email: info@tomatofarming.ai<br />
                  Phone: +91 98765 43210<br />
                  Support: 24/7 Available
                </p>
              </div>
            </div>
            <div className="border-t border-gray-600 mt-10 pt-10 text-center text-gray-400">
              <p className="text-lg">&copy; 2024 Tomato Farming AI Platform. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;


