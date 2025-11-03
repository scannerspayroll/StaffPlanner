import React, { useRef, useState } from 'react';
import { Shift, AssignedEmployee, Assignments } from '../types';
import EmployeeCard from './EmployeeCard';
import DownloadIcon from './icons/DownloadIcon';
import SettingsIcon from './icons/SettingsIcon';
import { useTranslation } from '../LanguageContext';

declare var html2canvas: any;
declare var jspdf: any;

interface FloorPlanProps {
  shift: Shift;
  assignedEmployees: AssignedEmployee[];
  allAssignments: Assignments;
  onDropEmployee: (employeeId: string, x: number, y: number) => void;
  onMoveEmployee: (assignmentId: string, x: number, y: number) => void;
  onRemoveAssignment: (assignmentId: string) => void;
  onEditAssignmentTime: (assignment: AssignedEmployee) => void;
  floorPlanUrl: string | null;
  setFloorPlanUrl: (url: string | null) => void;
}

const FloorPlan: React.FC<FloorPlanProps> = ({
  shift,
  assignedEmployees,
  allAssignments,
  onDropEmployee,
  onMoveEmployee,
  onRemoveAssignment,
  onEditAssignmentTime,
  floorPlanUrl,
  setFloorPlanUrl,
}) => {
  const { t } = useTranslation();
  const floorPlanRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [error, setError] = useState('');

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!floorPlanRef.current) return;

    try {
        const dataString = e.dataTransfer.getData('text/plain');
        if (!dataString) return;

        const data = JSON.parse(dataString);
        
        const rect = floorPlanRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (data.type === 'NEW_EMPLOYEE' && data.employeeId) {
            onDropEmployee(data.employeeId, x, y);
        } else if (data.type === 'MOVE_ASSIGNMENT' && data.assignmentId) {
            onMoveEmployee(data.assignmentId, x, y);
        }
    } catch (err) {
        console.error("Error handling drop:", err);
    }
  };

  const convertGoogleDriveUrl = (url: string): string => {
    const regex = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/;
    const match = url.match(regex);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}`;
    }
    return url;
  };

  const handleSaveUrl = () => {
    if (!inputUrl.trim()) {
      setError(t('errorUrlEmpty'));
      return;
    }
    const convertedUrl = convertGoogleDriveUrl(inputUrl);
    
    const isGoogleDrive = convertedUrl.includes('googleusercontent.com') || convertedUrl.includes('drive.google.com');
    const hasImageExtension = convertedUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i);

    if (!isGoogleDrive && !hasImageExtension) {
        setError(t('errorUrlInvalid'));
        return;
    }

    setError('');
    setFloorPlanUrl(convertedUrl);
  };

  const handleChangePlan = () => {
    if (floorPlanUrl) {
        setFloorPlanUrl(null);
        setInputUrl('');
        setError('');
    }
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      if (!floorPlanUrl) {
        alert(t('alertSetUrlBeforeExport'));
        setIsExporting(false);
        return;
      }

      const { jsPDF } = jspdf;
      const pdf = new jsPDF({ orientation: 'landscape' });

      const originalElement = floorPlanRef.current;
      if (!originalElement) {
        setIsExporting(false);
        return;
      }

      const shifts = Object.values(Shift);
      const shiftNames = {
        [Shift.Morning]: t('morning'),
        [Shift.Afternoon]: t('afternoon'),
        [Shift.Night]: t('night'),
      };

      for (let i = 0; i < shifts.length; i++) {
        const currentShift = shifts[i];
        const shiftAssignments = allAssignments[currentShift];

        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        container.style.width = originalElement.offsetWidth + 'px';
        container.style.height = originalElement.offsetHeight + 'px';
        document.body.appendChild(container);

        const floorPlanClone = document.createElement('div');
        floorPlanClone.className = "relative w-full h-full bg-cover bg-center overflow-hidden";
        floorPlanClone.style.backgroundImage = `url(${floorPlanUrl})`;
        floorPlanClone.style.width = '100%';
        floorPlanClone.style.height = '100%';

        const title = document.createElement('h2');
        title.innerText = `${t('shiftLabel')} ${shiftNames[currentShift]}`;
        title.className = "absolute top-2 left-2 p-1.5 bg-gray-900/80 text-white font-bold text-xs rounded-md";
        floorPlanClone.appendChild(title);
        
        shiftAssignments.forEach(employee => {
            const card = document.createElement('div');
            card.className = "absolute p-1.5 text-center bg-white rounded-lg border border-gray-400";
            card.style.left = `${employee.x}px`;
            card.style.top = `${employee.y}px`;
            card.style.transform = 'translate(-50%, -50%)';
            card.style.minWidth = '84px';

            const timeInfo = (employee.inTime && employee.outTime) 
                ? `<p class="text-[10px] text-indigo-700 font-semibold select-none">${employee.inTime} - ${employee.outTime}</p>`
                : '';

            card.innerHTML = `
              <p class="font-bold text-xs select-none">${employee.name}</p>
              <p class="text-[10px] text-gray-600 select-none mb-0.5">${employee.position}</p>
              ${timeInfo}
            `;
            floorPlanClone.appendChild(card);
        });

        container.appendChild(floorPlanClone);

        const canvas = await html2canvas(container, { useCORS: true, logging: false });
        const imgData = canvas.toDataURL('image/png');
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const ratio = Math.min(pdfWidth / canvas.width, pdfHeight / canvas.height);
        const imgWidth = canvas.width * ratio;
        const imgHeight = canvas.height * ratio;
        const x = (pdfWidth - imgWidth) / 2;
        const y = (pdfHeight - imgHeight) / 2;

        if (i > 0) {
          pdf.addPage();
        }
        pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);

        document.body.removeChild(container);
      }

      pdf.save('staff_plan.pdf');
    } catch (error) {
      console.error("Failed to export PDF:", error);
      alert(t('alertPdfExportError'));
    } finally {
      setIsExporting(false);
    }
  };

  const shiftName = {
    [Shift.Morning]: t('morning'),
    [Shift.Afternoon]: t('afternoon'),
    [Shift.Night]: t('night'),
  }[shift];

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-4 no-print">
        <h2 className="text-xl font-bold">{floorPlanUrl ? t('floorPlanTitle', { shift: shiftName }) : t('setupFloorPlanTitle')}</h2>
        <div className="flex items-center space-x-2">
           <button
            onClick={handleChangePlan}
            className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition-colors duration-200 shadow"
            title={t('changePlanTooltip')}
          >
            <SettingsIcon className="w-5 h-5" />
            <span>{t('changePlan')}</span>
          </button>
          <button
            onClick={handleExportPdf}
            disabled={isExporting || !floorPlanUrl}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors duration-200 shadow disabled:bg-indigo-400 disabled:cursor-not-allowed"
          >
            <DownloadIcon className="w-5 h-5" />
            <span>{isExporting ? t('exporting') : t('exportPDF')}</span>
          </button>
        </div>
      </div>

      {!floorPlanUrl ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-800 rounded-lg p-8 text-center">
          <p className="text-gray-300 mb-6 max-w-2xl">
            {t('setupIntro')}
          </p>

          <div className="w-full max-w-2xl text-sm text-gray-300 bg-gray-900 p-4 rounded-md mb-6 text-left">
              <h3 className="font-semibold text-base mb-2 text-gray-100">{t('driveInstructionsTitle')}</h3>
              <ol className="list-decimal list-inside space-y-2">
                  <li>{t('driveStep1')}</li>
                  <li>{t('driveStep2_1')} <code className="bg-gray-700 px-1 rounded">{t('driveStep2_2')}</code> {'>'} <code className="bg-gray-700 px-1 rounded">{t('driveStep2_2')}</code>.</li>
                  <li>{t('driveStep3_1')} <strong>{t('driveStep3_2')}</strong>, {t('driveStep3_3')} `Restricted` {t('driveStep3_4')} <strong>`{t('driveStep3_5')}`</strong>. <span className="font-bold text-yellow-400">{t('driveStep3_6')}</span></li>
                  <li>{t('driveStep4_1')} <strong>`{t('driveStep4_2')}`</strong>.</li>
                  <li>{t('driveStep5')}</li>
              </ol>
          </div>
          
          <div className="w-full max-w-lg">
            <label htmlFor="floor-plan-url" className="block text-gray-300 font-semibold mb-2 text-left">{t('floorPlanUrlLabel')}</label>
            <div className="flex flex-col sm:flex-row sm:space-x-2">
              <input
                id="floor-plan-url"
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                className="flex-grow px-4 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2 sm:mb-0"
                placeholder={t('urlPlaceholder')}
              />
              <button
                onClick={handleSaveUrl}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors duration-200 shadow"
              >
                {t('save')}
              </button>
            </div>
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          </div>
        </div>
      ) : (
        <div
          ref={floorPlanRef}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="relative flex-1 bg-cover bg-center rounded-lg shadow-inner overflow-hidden border-4 border-gray-800 floor-plan-for-print"
          style={{ backgroundImage: `url(${floorPlanUrl})` }}
        >
          {assignedEmployees.map((employee) => (
            <EmployeeCard
              key={employee.assignmentId}
              employee={employee}
              onRemove={onRemoveAssignment}
              onEditTime={onEditAssignmentTime}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FloorPlan;
