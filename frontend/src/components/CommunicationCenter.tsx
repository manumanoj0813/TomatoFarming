import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const CommunicationCenter: React.FC = () => {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        📱 Communication Center
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">SMS Alerts</h3>
          <p className="text-gray-600 mb-4">Send weather warnings and farming alerts via SMS</p>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
            Send SMS Alert
          </button>
        </div>
        
        <div className="bg-green-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">IVR Calls</h3>
          <p className="text-gray-600 mb-4">Make automated voice calls with farming recommendations</p>
          <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md">
            Make IVR Call
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommunicationCenter;
