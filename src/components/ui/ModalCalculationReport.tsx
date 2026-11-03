import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalculationResults } from '../../types';
import { X, FileText } from 'lucide-react';
import { AcademicPublicationReport } from './AcademicPublicationReport';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: CalculationResults | null;
}

export const ModalCalculationReport: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  results,
}) => {
  if (!isOpen || !results) return null;

  return (
    <AnimatePresence>
      <div className="report-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 10 }}
          transition={{ duration: 0.2 }}
          className="report-modal-content bg-[#FBF9F5] w-full max-w-5xl max-h-[96vh] rounded-lg shadow-2xl border border-[#E2D9CE] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="report-modal-header bg-[#0A3143] text-white px-6 py-3.5 flex items-center justify-between border-b-2 border-[#800020] no-print">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-slate-200" />
              <h2 className="font-serif text-base sm:text-lg font-bold">
                รายงานวิธีคำนวณและทฤษฎีกลศาสตร์ฉบับสมบูรณ์ (Academic Mechanics Report)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-300 hover:text-white p-1 rounded hover:bg-white/10 transition-colors"
              title="ปิดหน้าต่าง"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-8 overflow-y-auto flex-1 bg-[#F4EFE6]/40">
            <AcademicPublicationReport
              results={results}
              onBackToDashboard={onClose}
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
