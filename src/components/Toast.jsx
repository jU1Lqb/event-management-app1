import React, { useEffect } from 'react';
import { CheckCircle, XCircle, Info, AlertTriangle } from 'lucide-react';

const Toast = ({ message, type, onDismiss }) => {
  const toastTypes = {
    success: { icon: <CheckCircle />, bar: 'bg-green-500' },
    error: { icon: <XCircle />, bar: 'bg-red-500' },
    info: { icon: <Info />, bar: 'bg-blue-500' },
    warning: { icon: <AlertTriangle />, bar: 'bg-yellow-500' },
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 5000); // Auto-dismiss after 5 seconds
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 flex items-start space-x-3 animate-fadeIn mb-3 border border-gray-200">
      <div className={`text-white p-1 rounded-full ${toastTypes[type].bar}`}>
        {toastTypes[type].icon}
      </div>
      <div className="flex-1">
        <p className="font-semibold text-gray-800">{message.title}</p>
        <p className="text-sm text-gray-600">{message.description}</p>
      </div>
      <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600">
        <XCircle size={18} />
      </button>
    </div>
  );
};

export default Toast;