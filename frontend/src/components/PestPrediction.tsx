import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface DiseasePrediction {
  disease: string;
  confidence: number;
  description: string;
  symptoms: string[];
  treatment: string[];
  prevention: string[];
  severity: 'low' | 'medium' | 'high';
}

const PestPrediction: React.FC = () => {
  const { t } = useTranslation();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<DiseasePrediction | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;
    
    setLoading(true);
    
    // Simulate AI analysis delay
    setTimeout(() => {
      // Mock prediction result
      const mockPrediction: DiseasePrediction = {
        disease: 'Early Blight',
        confidence: 87.5,
        description: 'Early blight is a common fungal disease of tomatoes caused by Alternaria solani. It affects leaves, stems, and fruits.',
        symptoms: [
          'Dark brown spots with concentric rings on leaves',
          'Yellowing and wilting of lower leaves',
          'Brown lesions on stems',
          'Sunken spots on fruits'
        ],
        treatment: [
          'Remove and destroy infected plant parts',
          'Apply copper-based fungicides',
          'Improve air circulation around plants',
          'Avoid overhead irrigation'
        ],
        prevention: [
          'Use disease-resistant varieties',
          'Maintain proper plant spacing',
          'Apply mulch to prevent soil splash',
          'Rotate crops annually'
        ],
        severity: 'medium'
      };
      
      setPrediction(mockPrediction);
      setLoading(false);
    }, 2000);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'low': return '🟢';
      case 'medium': return '🟡';
      case 'high': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-pink-600 rounded-lg shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">
          🐛 {t('pest.title')}
        </h1>
        <p className="text-lg opacity-90">
          {t('pest.subtitle')}
        </p>
      </div>

      {/* Image Upload Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          📸 {t('pest.uploadImage')}
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="max-h-56 max-w-full rounded" />
                ) : (
                  <>
                    <svg className="w-6 h-6 mb-4 text-gray-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
                    </svg>
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">{t('pest.clickToUpload')}</span> {t('pest.orDragDrop')}
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG, JPEG (MAX. 10MB)</p>
                  </>
                )}
              </div>
              <input 
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={handleImageUpload}
              />
            </label>
          </div>
          
          {selectedImage && (
            <div className="text-center">
              <button
                onClick={analyzeImage}
                disabled={loading}
                className="bg-red-600 text-white px-6 py-3 rounded-md hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>{t('pest.analyzing')}</span>
                  </div>
                ) : (
                  `🔍 ${t('pest.analyzeImage')}`
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Analysis Results */}
      {prediction && (
        <div className="space-y-6">
          {/* Disease Overview */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                🎯 {t('pest.diseaseDetected')}
              </h3>
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getSeverityColor(prediction.severity)}`}>
                {getSeverityIcon(prediction.severity)} {prediction.severity.toUpperCase()} {t('pest.severity')}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">{prediction.disease}</h4>
                <p className="text-gray-600 text-sm mb-4">{prediction.description}</p>
                
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    🎯 {t('pest.confidence')}: {prediction.confidence}%
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${prediction.confidence}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">⚠️ {t('pest.symptoms')}</h5>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {prediction.symptoms.map((symptom, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-red-500 mr-2">•</span>
                        {symptom}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Treatment Recommendations */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              💊 {t('pest.treatmentRecommendations')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">🩹 {t('pest.immediateActions')}</h4>
                <ul className="space-y-2">
                  {prediction.treatment.map((action, index) => (
                    <li key={index} className="flex items-start text-sm text-gray-600">
                      <span className="text-green-500 mr-2">✓</span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">🛡️ {t('pest.preventionMeasures')}</h4>
                <ul className="space-y-2">
                  {prediction.prevention.map((measure, index) => (
                    <li key={index} className="flex items-start text-sm text-gray-600">
                      <span className="text-blue-500 mr-2">🛡️</span>
                      {measure}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Additional Resources */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              📚 {t('pest.additionalResources')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <div className="text-base mb-2">📖</div>
                <h4 className="font-medium text-gray-900 mb-2">{t('pest.guide')}</h4>
                <p className="text-sm text-gray-600 mb-3">{t('pest.guideDesc')}</p>
                <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors">
                  {t('pest.viewGuide')}
                </button>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <div className="text-base mb-2">🎥</div>
                <h4 className="font-medium text-gray-900 mb-2">{t('pest.videos')}</h4>
                <p className="text-sm text-gray-600 mb-3">{t('pest.videosDesc')}</p>
                <button className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 transition-colors">
                  {t('pest.watchVideos')}
                </button>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <div className="text-base mb-2">👨‍🌾</div>
                <h4 className="font-medium text-gray-900 mb-2">{t('pest.expert')}</h4>
                <p className="text-sm text-gray-600 mb-3">{t('pest.expertDesc')}</p>
                <button className="bg-purple-600 text-white px-4 py-2 rounded text-sm hover:bg-purple-700 transition-colors">
                  {t('pest.contactExpert')}
                </button>
              </div>
            </div>
          </div>

          {/* Prevention Tips */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              🌱 {t('pest.generalPrevention')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">🌿 {t('pest.culturalPractices')}</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• {t('pest.practice1')}</li>
                  <li>• {t('pest.practice2')}</li>
                  <li>• {t('pest.practice3')}</li>
                  <li>• {t('pest.practice4')}</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-3">🔬 {t('pest.monitoring')}</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• {t('pest.monitor1')}</li>
                  <li>• {t('pest.monitor2')}</li>
                  <li>• {t('pest.monitor3')}</li>
                  <li>• {t('pest.monitor4')}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Guidelines */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          📋 {t('pest.uploadGuidelines')}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">✅ {t('pest.do')}</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• {t('pest.do1')}</li>
              <li>• {t('pest.do2')}</li>
              <li>• {t('pest.do3')}</li>
              <li>• {t('pest.do4')}</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-3">❌ {t('pest.dont')}</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• {t('pest.dont1')}</li>
              <li>• {t('pest.dont2')}</li>
              <li>• {t('pest.dont3')}</li>
              <li>• {t('pest.dont4')}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PestPrediction;
