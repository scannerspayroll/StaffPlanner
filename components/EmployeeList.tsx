import React, { useState } from 'react';
import { Employee, AssignedEmployee } from '../types';
import EditIcon from './icons/EditIcon';
import TrashIcon from './icons/TrashIcon';
import GoogleSheetsIcon from './icons/GoogleSheetsIcon';
import GoogleSheetsModal from './GoogleSheetsModal';
import { useTranslation } from '../LanguageContext';
import ClockIcon from './icons/ClockIcon';

interface EmployeeListProps {
  employees: Employee[];
  assignments: AssignedEmployee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employeeId: string) => void;
  onImport: (employees: Omit<Employee, 'id'>[]) => void;
  onEditAssignmentTime: (assignment: AssignedEmployee) => void;
}

interface EmployeeListItemProps {
    employee: Employee;
    assignment: AssignedEmployee | undefined;
    onEdit: (employee: Employee) => void;
    onDelete: (employeeId: string) => void;
    onEditTime: (assignment: AssignedEmployee) => void;
}

const EmployeeListItem: React.FC<EmployeeListItemProps> = ({ employee, assignment, onEdit, onDelete, onEditTime }) => {
    const { t } = useTranslation();
    const isAssigned = !!assignment;

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        if (isAssigned) {
            e.preventDefault();
            return;
        }
        const dragData = JSON.stringify({ type: 'NEW_EMPLOYEE', employeeId: employee.id });
        e.dataTransfer.setData('text/plain', dragData);
        e.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div
            draggable={!isAssigned}
            onDragStart={handleDragStart}
            className={`p-3 rounded-lg flex justify-between items-center transition-all duration-200 ${
                isAssigned
                ? 'bg-gray-900 text-gray-500'
                : 'bg-gray-700 hover:bg-gray-600 cursor-grab active:cursor-grabbing'
            }`}
        >
            <div>
                <p className="font-semibold text-gray-200">{employee.name}</p>
                <p className="text-sm text-gray-400">{employee.position}</p>
                {assignment && (
                    <div className="mt-2 cursor-pointer" onClick={() => onEditTime(assignment)} title={t('editSchedule')}>
                        {assignment.inTime && assignment.outTime ? (
                            <div className="flex items-center text-xs text-indigo-400 font-semibold">
                                <ClockIcon className="w-3 h-3 mr-1.5"/>
                                <span>{`${assignment.inTime} - ${assignment.outTime}`}</span>
                            </div>
                        ) : (
                            <div className="flex items-center text-xs text-gray-500 hover:text-gray-300 transition-colors">
                                <ClockIcon className="w-3 h-3 mr-1.5"/>
                                <span>{t('addSchedule')}</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <div className="flex items-center space-x-2">
                <button onClick={() => onEdit(employee)} className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-gray-600 transition-colors" title={t('editEmployee')}>
                    <EditIcon />
                </button>
                <button onClick={() => onDelete(employee.id)} className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-gray-600 transition-colors" title={t('deleteEmployee')}>
                    <TrashIcon />
                </button>
            </div>
        </div>
    );
};


const EmployeeList: React.FC<EmployeeListProps> = ({ employees, assignments, onEdit, onDelete, onImport, onEditAssignmentTime }) => {
  const { t } = useTranslation();
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const assignmentsMap = new Map(assignments.map(a => [a.id, a]));

  const handleImport = (importedEmployees: Omit<Employee, 'id'>[]) => {
    onImport(importedEmployees);
    setIsSheetsModalOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">{t('employees')}</h2>
        <div className="flex items-center space-x-2">
            <button
                onClick={() => setIsSheetsModalOpen(true)}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 transition-colors duration-200 shadow"
                title={t('importFromGoogleSheets')}
            >
                <GoogleSheetsIcon />
                <span>{t('import')}</span>
            </button>
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto pr-2">
        {employees.length > 0 ? employees.map(employee => {
           const assignment = assignmentsMap.get(employee.id);
           return (
            <EmployeeListItem
                key={employee.id}
                employee={employee}
                assignment={assignment}
                onEdit={onEdit}
                onDelete={onDelete}
                onEditTime={onEditAssignmentTime}
            />
           );
        }) : (
            <p className="text-center text-gray-400 mt-8">{t('emptyEmployeeList')}</p>
        )}
      </div>
      {isSheetsModalOpen && (
        <GoogleSheetsModal
            onClose={() => setIsSheetsModalOpen(false)}
            onImport={handleImport}
        />
      )}
    </div>
  );
};

export default EmployeeList;