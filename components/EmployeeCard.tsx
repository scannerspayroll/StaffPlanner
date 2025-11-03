import React from 'react';
import { AssignedEmployee } from '../types';
import TrashIcon from './icons/TrashIcon';
import ClockIcon from './icons/ClockIcon';
import { useTranslation } from '../LanguageContext';

interface EmployeeCardProps {
  employee: AssignedEmployee;
  onRemove: (assignmentId: string) => void;
  onEditTime: (assignment: AssignedEmployee) => void;
}

const EmployeeCard: React.FC<EmployeeCardProps> = ({ employee, onRemove, onEditTime }) => {
  const { t } = useTranslation();
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    const dragData = JSON.stringify({ type: 'MOVE_ASSIGNMENT', assignmentId: employee.assignmentId });
    e.dataTransfer.setData('text/plain', dragData);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setDragImage(new Image(), 0, 0);
  };
  
  const handleRemoveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onRemove(employee.assignmentId);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={() => onEditTime(employee)}
      className="absolute p-1.5 text-center bg-white text-gray-800 rounded-lg shadow-lg cursor-pointer group transform -translate-x-1/2 -translate-y-1/2 print:shadow-none print:border print:border-gray-400 min-w-[84px]"
      style={{ left: `${employee.x}px`, top: `${employee.y}px` }}
    >
      <div className="cursor-move">
        <p className="font-bold text-xs select-none">{employee.name}</p>
        <p className="text-[10px] text-gray-600 select-none mb-0.5">{employee.position}</p>
      </div>
      
      {employee.inTime && employee.outTime ? (
        <p className="text-[10px] text-indigo-600 font-semibold select-none">{`${employee.inTime} - ${employee.outTime}`}</p>
      ) : (
        <div className="flex items-center justify-center text-[10px] text-gray-500 hover:text-indigo-600 transition-colors">
            <ClockIcon className="w-2.5 h-2.5 mr-1" />
            <span>{t('addSchedule')}</span>
        </div>
      )}

      <button 
        onClick={handleRemoveClick} 
        className="absolute -top-1.5 -right-1.5 bg-red-500 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600 no-print"
        title={t('removeFromPlan')}
      >
        <TrashIcon className="w-2.5 h-2.5"/>
      </button>
    </div>
  );
};

export default EmployeeCard;