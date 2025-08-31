import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

interface Crop {
  id: number;
  name: string;
  variety: string;
  planting_date: string;
  expected_harvest_date: string;
  area_hectares: number;
  status: string;
  created_at: string;
}

interface FarmingRecord {
  id: number;
  crop_id: number;
  date: string;
  activity_type: string;
  description: string;
  cost: number;
  notes: string;
}

interface PlantingRecommendation {
  recommendation: string;
  confidence: number;
  factors: string[];
  optimal_planting_date: string;
  expected_yield: number;
}

const CropManagement: React.FC = () => {
  const { t } = useTranslation();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [farmingRecords, setFarmingRecords] = useState<FarmingRecord[]>([]);
  const [plantingRecommendation, setPlantingRecommendation] = useState<PlantingRecommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [newCrop, setNewCrop] = useState({
    name: 'Tomato',
    variety: '',
    planting_date: '',
    area_hectares: 0,
    expected_harvest_date: ''
  });

  const [newRecord, setNewRecord] = useState({
    crop_id: 0,
    activity_type: '',
    description: '',
    cost: 0,
    notes: ''
  });

  useEffect(() => {
    fetchCrops();
    fetchFarmingRecords();
  }, []);

  const fetchCrops = async () => {
    try {
      const response = await axios.get('http://localhost:8000/crops/');
      setCrops(response.data);
    } catch (err) {
      setError('Failed to fetch crops');
    }
  };

  const fetchFarmingRecords = async () => {
    try {
      const response = await axios.get('http://localhost:8000/farming-records/');
      setFarmingRecords(response.data);
    } catch (err) {
      setError('Failed to fetch farming records');
    }
  };

  const createCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/crops/', newCrop);
      if (response.data) {
        setNewCrop({
          name: 'Tomato',
          variety: '',
          planting_date: '',
          area_hectares: 0,
          expected_harvest_date: ''
        });
        fetchCrops();
        setError('');
      }
    } catch (err) {
      setError('Failed to create crop');
    } finally {
      setLoading(false);
    }
  };

  const createFarmingRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/farming-records/', newRecord);
      if (response.data) {
        setNewRecord({
          crop_id: 0,
          activity_type: '',
          description: '',
          cost: 0,
          notes: ''
        });
        fetchFarmingRecords();
        setError('');
      }
    } catch (err) {
      setError('Failed to create farming record');
    } finally {
      setLoading(false);
    }
  };

  const getPlantingRecommendation = async () => {
    setLoading(true);
    try {
      // This would call your AI model endpoint
      const mockRecommendation: PlantingRecommendation = {
        recommendation: t('crops.plantingRecommendation'),
        confidence: 0.85,
        factors: [
          t('crops.factorWeather'),
          t('crops.factorSoil'),
          t('crops.factorMarket')
        ],
        optimal_planting_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        expected_yield: 25.5
      };
      setPlantingRecommendation(mockRecommendation);
    } catch (err) {
      setError('Failed to get planting recommendation');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planted': return 'bg-blue-100 text-blue-800';
      case 'growing': return 'bg-green-100 text-green-800';
      case 'harvested': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          🚜 {t('crops.title')}
        </h2>
        
        {/* Planting Recommendation */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            🌱 {t('crops.plantingGuidance')}
          </h3>
          {plantingRecommendation ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-700 mb-2">
                  <strong>{t('crops.recommendation')}:</strong> {plantingRecommendation.recommendation}
                </p>
                <p className="text-gray-600 text-sm">
                  <strong>{t('crops.confidence')}:</strong> {(plantingRecommendation.confidence * 100).toFixed(0)}%
                </p>
                <p className="text-gray-600 text-sm">
                  <strong>{t('crops.optimalDate')}:</strong> {plantingRecommendation.optimal_planting_date}
                </p>
                <p className="text-gray-600 text-sm">
                  <strong>{t('crops.expectedYield')}:</strong> {plantingRecommendation.expected_yield} tons/ha
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-800 mb-2">{t('crops.factors')}:</h4>
                <ul className="space-y-1">
                  {plantingRecommendation.factors.map((factor, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      {factor}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <button
              onClick={getPlantingRecommendation}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md disabled:opacity-50"
            >
              {loading ? t('common.loading') : t('crops.getRecommendation')}
            </button>
          )}
        </div>

        {/* Create New Crop */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            🌱 {t('crops.createNew')}
          </h3>
          <form onSubmit={createCrop} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.variety')}
              </label>
              <input
                type="text"
                value={newCrop.variety}
                onChange={(e) => setNewCrop({...newCrop, variety: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.plantingDate')}
              </label>
              <input
                type="date"
                value={newCrop.planting_date}
                onChange={(e) => setNewCrop({...newCrop, planting_date: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.area')} (hectares)
              </label>
              <input
                type="number"
                step="0.1"
                value={newCrop.area_hectares}
                onChange={(e) => setNewCrop({...newCrop, area_hectares: parseFloat(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.expectedHarvest')}
              </label>
              <input
                type="date"
                value={newCrop.expected_harvest_date}
                onChange={(e) => setNewCrop({...newCrop, expected_harvest_date: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md disabled:opacity-50"
              >
                {loading ? t('common.loading') : t('crops.createCrop')}
              </button>
            </div>
          </form>
        </div>

        {/* Create Farming Record */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            📝 {t('crops.createRecord')}
          </h3>
          <form onSubmit={createFarmingRecord} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.selectCrop')}
              </label>
              <select
                value={newRecord.crop_id}
                onChange={(e) => setNewRecord({...newRecord, crop_id: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option value={0}>{t('crops.selectCrop')}</option>
                {crops.map(crop => (
                  <option key={crop.id} value={crop.id}>
                    {crop.variety} - {crop.area_hectares}ha
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.activityType')}
              </label>
              <select
                value={newRecord.activity_type}
                onChange={(e) => setNewRecord({...newRecord, activity_type: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option value="">{t('crops.selectActivity')}</option>
                <option value="planting">{t('crops.planting')}</option>
                <option value="fertilizing">{t('crops.fertilizing')}</option>
                <option value="irrigation">{t('crops.irrigation')}</option>
                <option value="pest_control">{t('crops.pestControl')}</option>
                <option value="harvesting">{t('crops.harvesting')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.description')}
              </label>
              <input
                type="text"
                value={newRecord.description}
                onChange={(e) => setNewRecord({...newRecord, description: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.cost')} (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={newRecord.cost}
                onChange={(e) => setNewRecord({...newRecord, cost: parseFloat(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('crops.notes')}
              </label>
              <textarea
                value={newRecord.notes}
                onChange={(e) => setNewRecord({...newRecord, notes: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                rows={3}
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md disabled:opacity-50"
              >
                {loading ? t('common.loading') : t('crops.createRecord')}
              </button>
            </div>
          </form>
        </div>

        {/* Current Crops */}
        <div className="bg-white rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 p-6 border-b border-gray-200">
            🌾 {t('crops.currentCrops')}
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.variety')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.plantingDate')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.area')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.status')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.expectedHarvest')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {crops.map(crop => (
                  <tr key={crop.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {crop.variety}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(crop.planting_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {crop.area_hectares} ha
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(crop.status)}`}>
                        {t(`crops.status.${crop.status}`)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(crop.expected_harvest_date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Farming Records */}
        <div className="bg-white rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 p-6 border-b border-gray-200">
            📋 {t('crops.recentRecords')}
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.date')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.activity')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.description')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('crops.cost')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {farmingRecords.slice(0, 10).map(record => (
                  <tr key={record.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {t(`crops.activities.${record.activity_type}`)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {record.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ₹{record.cost}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
    </div>
  );
};

export default CropManagement;
