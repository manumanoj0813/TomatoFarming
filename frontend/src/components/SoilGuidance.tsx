import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface SoilProfile {
  soilType: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  organicMatter: number;
  moisture: number;
}

interface FertilizerRecommendation {
  name: string;
  amount: number;
  unit: string;
  frequency: string;
  description: string;
}

interface IrrigationSchedule {
  stage: string;
  frequency: string;
  duration: string;
  amount: string;
  notes: string;
}

const SoilGuidance: React.FC = () => {
  const { t } = useTranslation();
  const [soilProfile, setSoilProfile] = useState<SoilProfile>({
    soilType: 'clay_loam',
    ph: 6.5,
    nitrogen: 45,
    phosphorus: 35,
    potassium: 180,
    organicMatter: 2.8,
    moisture: 65
  });

  const [showResults, setShowResults] = useState(false);

  const soilTypes = [
    { value: 'clay_loam', label: 'Clay Loam', color: '#8B4513' },
    { value: 'sandy_loam', label: 'Sandy Loam', color: '#D2B48C' },
    { value: 'silt_loam', label: 'Silt Loam', color: '#C0C0C0' },
    { value: 'clay', label: 'Clay', color: '#654321' },
    { value: 'sandy', label: 'Sandy', color: '#F4A460' }
  ];

  const getSoilColor = (type: string) => {
    return soilTypes.find(st => st.value === type)?.color || '#8B4513';
  };

  const getSoilLabel = (type: string) => {
    return soilTypes.find(st => st.value === type)?.label || 'Clay Loam';
  };

  const analyzeSoil = () => {
    setShowResults(true);
  };

  const getPhStatus = (ph: number) => {
    if (ph < 5.5) return { status: 'Acidic', color: 'text-red-600', bg: 'bg-red-50' };
    if (ph > 7.5) return { status: 'Alkaline', color: 'text-blue-600', bg: 'bg-blue-50' };
    return { status: 'Optimal', color: 'text-green-600', bg: 'bg-green-50' };
  };

  const getNutrientStatus = (value: number, optimal: number, tolerance: number) => {
    if (value < optimal - tolerance) return { status: 'Low', color: 'text-red-600', bg: 'bg-red-50' };
    if (value > optimal + tolerance) return { status: 'High', color: 'text-blue-600', bg: 'bg-blue-50' };
    return { status: 'Optimal', color: 'text-green-600', bg: 'bg-green-50' };
  };

  const generateFertilizerRecommendations = (): FertilizerRecommendation[] => {
    const recommendations: FertilizerRecommendation[] = [];
    
    if (soilProfile.nitrogen < 40) {
      recommendations.push({
        name: 'Urea (46-0-0)',
        amount: 150,
        unit: 'kg/ha',
        frequency: 'Split application',
        description: 'Apply 50% at planting, 25% at 30 DAS, 25% at 60 DAS'
      });
    }
    
    if (soilProfile.phosphorus < 30) {
      recommendations.push({
        name: 'DAP (18-46-0)',
        amount: 250,
        unit: 'kg/ha',
        frequency: 'Basal application',
        description: 'Apply entire amount at the time of planting'
      });
    }
    
    if (soilProfile.potassium < 150) {
      recommendations.push({
        name: 'MOP (0-0-60)',
        amount: 100,
        unit: 'kg/ha',
        frequency: 'Split application',
        description: 'Apply 50% at planting and 50% at 45 DAS'
      });
    }
    
    if (soilProfile.organicMatter < 2.0) {
      recommendations.push({
        name: 'Farm Yard Manure',
        amount: 10,
        unit: 'tonnes/ha',
        frequency: 'Before planting',
        description: 'Incorporate well into soil 2-3 weeks before planting'
      });
    }
    
    return recommendations;
  };

  const generateIrrigationSchedule = (): IrrigationSchedule[] => {
    return [
      {
        stage: 'Germination (0-7 DAS)',
        frequency: 'Daily',
        duration: 'Light',
        amount: '2-3 mm',
        notes: 'Keep soil surface moist for seed germination'
      },
      {
        stage: 'Vegetative (8-35 DAS)',
        frequency: 'Every 3-4 days',
        duration: 'Moderate',
        amount: '4-5 mm',
        notes: 'Maintain adequate moisture for root development'
      },
      {
        stage: 'Flowering (36-60 DAS)',
        frequency: 'Every 2-3 days',
        duration: 'Moderate',
        amount: '5-6 mm',
        notes: 'Critical period - avoid water stress'
      },
      {
        stage: 'Fruiting (61-90 DAS)',
        frequency: 'Every 2-3 days',
        duration: 'Moderate',
        amount: '5-6 mm',
        notes: 'Maintain consistent moisture for fruit development'
      },
      {
        stage: 'Ripening (91-120 DAS)',
        frequency: 'Every 4-5 days',
        duration: 'Light',
        amount: '3-4 mm',
        notes: 'Reduce irrigation to improve fruit quality'
      }
    ];
  };

  const nutrientData = [
    { name: 'Nitrogen', value: soilProfile.nitrogen, optimal: 50, unit: 'kg/ha' },
    { name: 'Phosphorus', value: soilProfile.phosphorus, optimal: 40, unit: 'kg/ha' },
    { name: 'Potassium', value: soilProfile.potassium, optimal: 200, unit: 'kg/ha' }
  ];

  const pieData = [
    { name: 'Nitrogen', value: soilProfile.nitrogen, color: '#3B82F6' },
    { name: 'Phosphorus', value: soilProfile.phosphorus, color: '#10B981' },
    { name: 'Potassium', value: soilProfile.potassium, color: '#F59E0B' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">
          🌱 {t('soil.title')}
        </h1>
        <p className="text-lg opacity-90">
          {t('soil.subtitle')}
        </p>
      </div>

      {/* Soil Profile Input Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          🧪 {t('soil.profileInput')}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('soil.soilType')}
            </label>
            <select
              value={soilProfile.soilType}
              onChange={(e) => setSoilProfile({...soilProfile, soilType: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {soilTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              pH Level
            </label>
            <input
              type="number"
              step="0.1"
              min="4.0"
              max="9.0"
              value={soilProfile.ph}
              onChange={(e) => setSoilProfile({...soilProfile, ph: parseFloat(e.target.value)})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nitrogen (kg/ha)
            </label>
            <input
              type="number"
              value={soilProfile.nitrogen}
              onChange={(e) => setSoilProfile({...soilProfile, nitrogen: parseInt(e.target.value)})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phosphorus (kg/ha)
            </label>
            <input
              type="number"
              value={soilProfile.phosphorus}
              onChange={(e) => setSoilProfile({...soilProfile, phosphorus: parseInt(e.target.value)})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Potassium (kg/ha)
            </label>
            <input
              type="number"
              value={soilProfile.potassium}
              onChange={(e) => setSoilProfile({...soilProfile, potassium: parseInt(e.target.value)})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Organic Matter (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={soilProfile.organicMatter}
              onChange={(e) => setSoilProfile({...soilProfile, organicMatter: parseFloat(e.target.value)})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={analyzeSoil}
            className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition-colors font-medium"
          >
            🔍 {t('soil.analyzeSoil')}
          </button>
        </div>
      </div>

      {showResults && (
        <>
          {/* Soil Analysis Results */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              📊 {t('soil.analysisResults')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Soil Type and pH */}
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-8 h-8 rounded-full border-2 border-gray-300"
                    style={{ backgroundColor: getSoilColor(soilProfile.soilType) }}
                  ></div>
                  <div>
                    <p className="text-sm text-gray-600">{t('soil.soilType')}</p>
                    <p className="font-medium">{getSoilLabel(soilProfile.soilType)}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">pH Level</p>
                  <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getPhStatus(soilProfile.ph).bg} ${getPhStatus(soilProfile.ph).color}`}>
                    {soilProfile.ph} - {getPhStatus(soilProfile.ph).status}
                  </div>
                </div>
              </div>

              {/* Nutrient Chart */}
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Nutrient Status Table */}
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-3">{t('soil.nutrientStatus')}</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {t('soil.nutrient')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {t('soil.currentValue')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {t('soil.optimalRange')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {t('soil.status')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {nutrientData.map((nutrient, index) => {
                      const status = getNutrientStatus(nutrient.value, nutrient.optimal, 20);
                      return (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {nutrient.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {nutrient.value} {nutrient.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {nutrient.optimal - 20} - {nutrient.optimal + 20} {nutrient.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${status.bg} ${status.color}`}>
                              {status.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Fertilizer Recommendations */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              💊 {t('soil.fertilizerRecommendations')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {generateFertilizerRecommendations().map((rec, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">{rec.name}</h4>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-gray-600">{t('soil.amount')}:</span> {rec.amount} {rec.unit}</p>
                    <p><span className="text-gray-600">{t('soil.frequency')}:</span> {rec.frequency}</p>
                    <p><span className="text-gray-600">{t('soil.description')}:</span> {rec.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Irrigation Schedule */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              💧 {t('soil.irrigationSchedule')}
            </h3>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('soil.growthStage')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('soil.frequency')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('soil.duration')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('soil.amount')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('soil.notes')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {generateIrrigationSchedule().map((schedule, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {schedule.stage}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {schedule.frequency}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {schedule.duration}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {schedule.amount}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {schedule.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Best Practices */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              📚 {t('soil.bestPractices')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">🌱 {t('soil.soilPreparation')}</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• {t('soil.prepTip1')}</li>
                  <li>• {t('soil.prepTip2')}</li>
                  <li>• {t('soil.prepTip3')}</li>
                  <li>• {t('soil.prepTip4')}</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">💊 {t('soil.fertilizerTips')}</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• {t('soil.fertTip1')}</li>
                  <li>• {t('soil.fertTip2')}</li>
                  <li>• {t('soil.fertTip3')}</li>
                  <li>• {t('soil.fertTip4')}</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SoilGuidance;
