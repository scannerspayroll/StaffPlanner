import React, { useState, useEffect, useCallback } from 'react';
import { Employee, Shift, AssignedEmployee, Assignments } from './types';
import EmployeeList from './components/EmployeeList';
import FloorPlan from './components/FloorPlan';
import EmployeeModal from './components/EmployeeModal';
import ShiftSelector from './components/ShiftSelector';
import TimeInputModal from './components/TimeInputModal';
import { useTranslation } from './LanguageContext';
import LanguageSwitcher from './components/LanguageSwitcher';

const App: React.FC = () => {
  const { t } = useTranslation();
  
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const savedEmployees = localStorage.getItem('employees');
      if (savedEmployees) {
        const parsed = JSON.parse(savedEmployees);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {
      console.error("Failed to parse employees from localStorage", error);
    }
    return [];
  });

  const [assignments, setAssignments] = useState<Assignments>(() => {
    const defaultState = {
      [Shift.Morning]: [],
      [Shift.Afternoon]: [],
      [Shift.Night]: [],
    };
    try {
      const savedAssignments = localStorage.getItem('assignments');
      if (savedAssignments) {
        const parsed = JSON.parse(savedAssignments);
        if (parsed && typeof parsed === 'object' && Shift.Morning in parsed && Shift.Afternoon in parsed && Shift.Night in parsed) {
          return parsed;
        }
      }
    } catch (error) {
      console.error("Failed to parse assignments from localStorage", error);
    }
    return defaultState;
  });

  const [floorPlanUrl, setFloorPlanUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem('floorPlanUrl');
    } catch (error) {
      console.error("Failed to read floorPlanUrl from localStorage", error);
      return null;
    }
  });

  const [activeShift, setActiveShift] = useState<Shift>(Shift.Morning);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null>(null);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [assignmentToEditTime, setAssignmentToEditTime] = useState<AssignedEmployee | null>(null);

  useEffect(() => {
    try {
        localStorage.setItem('employees', JSON.stringify(employees));
    } catch (error) {
        console.error("Failed to save employees to localStorage", error);
    }
  }, [employees]);

  useEffect(() => {
    try {
        localStorage.setItem('assignments', JSON.stringify(assignments));
    } catch (error) {
        console.error("Failed to save assignments to localStorage", error);
    }
  }, [assignments]);

  useEffect(() => {
    try {
      if (floorPlanUrl) {
        localStorage.setItem('floorPlanUrl', floorPlanUrl);
      } else {
        localStorage.removeItem('floorPlanUrl');
      }
    } catch (error) {
      console.error("Failed to save floorPlanUrl to localStorage", error);
    }
  }, [floorPlanUrl]);

  const handleEditEmployee = (employee: Employee) => {
    setEmployeeToEdit(employee);
    setIsModalOpen(true);
  };
  
  const handleDeleteEmployee = (employeeId: string) => {
    if (window.confirm(t('deleteEmployeeConfirm'))) {
      setEmployees(prev => prev.filter(e => e.id !== employeeId));
      setAssignments(prev => {
        const next = { ...prev };
        (Object.keys(next) as Shift[]).forEach(shift => {
          next[shift] = next[shift].filter(a => a.id !== employeeId);
        });
        return next;
      });
    }
  };

  const handleSaveEmployee = (employee: Employee) => {
    if (employeeToEdit) {
      setEmployees(employees.map(e => (e.id === employee.id ? employee : e)));
    }
    setIsModalOpen(false);
    setEmployeeToEdit(null);
  };

  const handleImportEmployees = (importedEmployees: Omit<Employee, 'id'>[]) => {
    const newEmployeesWithIds = importedEmployees.map((emp, index) => ({
      ...emp,
      id: `imported-${Date.now()}-${index}`
    }));

    const existingNames = new Set(employees.map(e => e.name.trim().toLowerCase()));
    const uniqueNewEmployees = newEmployeesWithIds.filter(
      emp => !existingNames.has(emp.name.trim().toLowerCase())
    );

    if(uniqueNewEmployees.length > 0) {
        setEmployees(prev => [...prev, ...uniqueNewEmployees]);
    }
    alert(t('importSuccessMessage', { count: uniqueNewEmployees.length, skipped: importedEmployees.length - uniqueNewEmployees.length }));
  };

  const handleDropEmployee = useCallback((employeeId: string, x: number, y: number) => {
    const employee = employees.find(e => e.id === employeeId);
    if (employee) {
      const newAssignment: AssignedEmployee = {
        ...employee,
        assignmentId: `${employeeId}-${Date.now()}`,
        x,
        y,
        inTime: '',
        outTime: '',
      };
      setAssignments(prev => ({
        ...prev,
        [activeShift]: [...prev[activeShift], newAssignment],
      }));
    }
  }, [activeShift, employees]);

  const handleMoveEmployee = useCallback((assignmentId: string, x: number, y: number) => {
    setAssignments(prev => ({
      ...prev,
      [activeShift]: prev[activeShift].map(a =>
        a.assignmentId === assignmentId ? { ...a, x, y } : a
      ),
    }));
  }, [activeShift]);

  const handleRemoveAssignment = useCallback((assignmentId: string) => {
    setAssignments(prev => ({
        ...prev,
        [activeShift]: prev[activeShift].filter(a => a.assignmentId !== assignmentId),
    }));
  }, [activeShift]);

  const handleOpenTimeModal = (assignment: AssignedEmployee) => {
    setAssignmentToEditTime(assignment);
    setIsTimeModalOpen(true);
  };

  const handleCloseTimeModal = () => {
    setAssignmentToEditTime(null);
    setIsTimeModalOpen(false);
  };

  const handleSaveAssignmentTime = (assignmentId: string, inTime: string, outTime: string) => {
    setAssignments(prev => ({
        ...prev,
        [activeShift]: prev[activeShift].map(a =>
            a.assignmentId === assignmentId ? { ...a, inTime, outTime } : a
        ),
    }));
    handleCloseTimeModal();
  };

  return (
    <div className="flex flex-col h-screen font-sans bg-gray-900 text-gray-200">
      <header className="no-print bg-gray-800 border-b border-gray-700 p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-100">{t('appTitle')}</h1>
        <div className="flex items-center space-x-4">
          <ShiftSelector activeShift={activeShift} setActiveShift={setActiveShift} />
          <LanguageSwitcher />
        </div>
      </header>
      <main className="flex flex-1 overflow-hidden">
        <aside className="no-print w-1/4 xl:w-1/5 bg-gray-800 p-4 overflow-y-auto border-r border-gray-700">
          <EmployeeList
            employees={employees}
            onEdit={handleEditEmployee}
            onDelete={handleDeleteEmployee}
            assignments={assignments[activeShift]}
            onImport={handleImportEmployees}
            onEditAssignmentTime={handleOpenTimeModal}
          />
        </aside>
        <section className="flex-1 p-4 md:p-6 lg:p-8 bg-gray-900 overflow-auto print-area">
          <FloorPlan
            shift={activeShift}
            assignedEmployees={assignments[activeShift]}
            allAssignments={assignments}
            onDropEmployee={handleDropEmployee}
            onMoveEmployee={handleMoveEmployee}
            onRemoveAssignment={handleRemoveAssignment}
            onEditAssignmentTime={handleOpenTimeModal}
            floorPlanUrl={floorPlanUrl}
            setFloorPlanUrl={setFloorPlanUrl}
          />
        </section>
      </main>
      {isModalOpen && (
        <EmployeeModal 
            employee={employeeToEdit}
            onSave={handleSaveEmployee}
            onClose={() => { setIsModalOpen(false); setEmployeeToEdit(null); }}
        />
      )}
      {isTimeModalOpen && assignmentToEditTime && (
        <TimeInputModal
            assignment={assignmentToEditTime}
            onClose={handleCloseTimeModal}
            onSave={handleSaveAssignmentTime}
        />
      )}
    </div>
  );
};

export default App;