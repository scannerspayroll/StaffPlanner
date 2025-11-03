import React, { useState } from 'react';
import { Employee } from '../types';
import { useTranslation } from '../LanguageContext';

interface GoogleSheetsModalProps {
  onClose: () => void;
  onImport: (employees: Omit<Employee, 'id'>[]) => void;
}

const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({ onClose, onImport }) => {
  const { t } = useTranslation();
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseGoogleSheetUrl = (url: string): string | null => {
    const sheetIdRegex = /spreadsheets\/d\/([a-zA-Z0-9-_]+)/;
    const sheetIdMatch = url.match(sheetIdRegex);
    if (!sheetIdMatch) return null;
    const sheetId = sheetIdMatch[1];

    let gid = '0';
    const gidRegex = /gid=([0-9]+)/;
    const gidMatch = url.match(gidRegex);
    if (gidMatch) {
      gid = gidMatch[1];
    }
    
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  };

  const handleImport = async () => {
    setIsLoading(true);
    setError(null);
    
    const csvUrl = parseGoogleSheetUrl(url);
    if (!csvUrl) {
      setError(t('sheetsErrorInvalidUrl'));
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error(t('sheetsErrorFetch'));
      }
      const csvText = await response.text();
      
      const rows = csvText.split(/\r?\n/).filter(row => row.trim() !== '');
      if (rows.length < 2) {
        throw new Error(t('sheetsErrorEmpty'));
      }

      const headers = rows[0].split(',').map(h => h.trim().toLowerCase());
      // Backend logic should not depend on UI language. Always expect 'Name' and 'Position'.
      const nameHeader = 'name';
      const positionHeader = 'position';

      const nameIndex = headers.indexOf(nameHeader);
      const positionIndex = headers.indexOf(positionHeader);

      if (nameIndex === -1 || positionIndex === -1) {
        throw new Error(t('sheetsErrorHeaders'));
      }

      const employees: Omit<Employee, 'id'>[] = rows.slice(1).map(row => {
        const columns = row.split(',');
        const name = columns[nameIndex]?.trim();
        const position = columns[positionIndex]?.trim();
        if (name && position) {
          return { name, position };
        }
        return null;
      }).filter((e): e is Omit<Employee, 'id'> => e !== null);

      if (employees.length === 0) {
        throw new Error(t('sheetsErrorNoEmployees'));
      }

      onImport(employees);

    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError(t('sheetsErrorUnknown'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
      <div className="bg-gray-800 rounded-lg p-8 shadow-2xl w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-4 text-gray-100">{t('importFromGoogleSheets')}</h2>
        <div className="text-sm text-gray-300 bg-gray-900 p-4 rounded-md mb-6">
            <h3 className="font-semibold text-base mb-2 text-gray-100">{t('instructions')}</h3>
            <ol className="list-decimal list-inside space-y-1">
                <li>{t('sheetsStep1')}</li>
                <li>{t('sheetsStep2_1')} `{t('sheetsStep2_2')}` {'>'} `{t('sheetsStep2_3')}` {'>'} `{t('sheetsStep2_4')}`.</li>
                <li>{t('sheetsStep3_1')} `{t('sheetsStep3_2')}`, {t('sheetsStep3_3')} `{t('sheetsStep3_4')}`.</li>
                <li>{t('sheetsStep4_1')} `{t('sheetsStep4_2')}` {t('sheetsStep4_3')}.</li>
                <li>{t('sheetsStep5')}</li>
            </ol>
        </div>
        <div className="mb-4">
          <label htmlFor="sheet-url" className="block text-gray-300 font-semibold mb-2">{t('googleSheetUrlLabel')}</label>
          <input
            id="sheet-url"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="https://docs.google.com/spreadsheets/d/..."
          />
        </div>
        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-gray-200 rounded-lg hover:bg-gray-500 transition-colors"
            disabled={isLoading}
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            onClick={handleImport}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed"
            disabled={isLoading || !url}
          >
            {isLoading ? t('importing') : t('import')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GoogleSheetsModal;