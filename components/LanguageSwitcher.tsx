import React from 'react';
import { useTranslation } from '../LanguageContext';

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useTranslation();

  return (
    <div className="flex space-x-1 bg-gray-700 rounded-lg p-1">
      <button
        onClick={() => setLanguage('es')}
        className={`px-3 py-1 text-sm font-bold rounded-md transition-colors duration-200 ${
          language === 'es'
            ? 'bg-indigo-600 text-white'
            : 'bg-transparent text-gray-300 hover:bg-gray-600'
        }`}
      >
        ES
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`px-3 py-1 text-sm font-bold rounded-md transition-colors duration-200 ${
          language === 'en'
            ? 'bg-indigo-600 text-white'
            : 'bg-transparent text-gray-300 hover:bg-gray-600'
        }`}
      >
        EN
      </button>
    </div>
  );
};

export default LanguageSwitcher;
