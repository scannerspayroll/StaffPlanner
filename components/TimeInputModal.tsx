import React, { useState } from 'react';
import { AssignedEmployee } from '../types';
import { useTranslation } from '../LanguageContext';

interface TimeInputModalProps {
  assignment: AssignedEmployee;
  onSave: (assignmentId: string, inTime: string, outTime: string) => void;
  onClose: () => void;
}

const TimeInputModal: React.FC<TimeInputModalProps> = ({ assignment, onSave, onClose }) => {
  const { t } = useTranslation();
  const [inTime, setInTime] = useState(assignment.inTime || '');
  const [outTime, setOutTime] = useState(assignment.outTime || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(assignment.assignmentId, inTime, outTime);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 no-print">
      <div className="bg-gray-800 rounded-lg p-8 shadow-2xl w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-2 text-gray-100">{t('assignScheduleTitle')}</h2>
        <p className="text-gray-400 mb-6">{t('for')} <span className="font-semibold text-gray-200">{assignment.name}</span></p>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label htmlFor="inTime" className="block text-gray-300 font-semibold mb-2">{t('inTimeLabel')}</label>
              <input
                id="inTime"
                type="time"
                value={inTime}
                onChange={(e) => setInTime(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label htmlFor="outTime" className="block text-gray-300 font-semibold mb-2">{t('outTimeLabel')}</label>
              <input
                id="outTime"
                type="time"
                value={outTime}
                onChange={(e) => setOutTime(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-gray-600 text-gray-200 rounded-lg hover:bg-gray-500 transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {t('saveSchedule')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TimeInputModal;
