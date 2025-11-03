import React from 'react';
import { Shift } from '../types';
import { useTranslation } from '../LanguageContext';

interface ShiftSelectorProps {
  activeShift: Shift;
  setActiveShift: (shift: Shift) => void;
}

const ShiftSelector: React.FC<ShiftSelectorProps> = ({ activeShift, setActiveShift }) => {
  const { t } = useTranslation();
  
  const shiftMapping: { [key in Shift]: string } = {
    [Shift.Morning]: t('morning'),
    [Shift.Afternoon]: t('afternoon'),
    [Shift.Night]: t('night'),
  };

  return (
    <div className="flex space-x-2 bg-gray-700 rounded-lg p-1">
      {(Object.values(Shift) as Shift[]).map(shift => (
        <button
          key={shift}
          onClick={() => setActiveShift(shift)}
          className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${
            activeShift === shift
              ? 'bg-indigo-600 text-white shadow'
              : 'bg-transparent text-gray-300 hover:bg-gray-600'
          }`}
        >
          {shiftMapping[shift]}
        </button>
      ))}
    </div>
  );
};

export default ShiftSelector;
