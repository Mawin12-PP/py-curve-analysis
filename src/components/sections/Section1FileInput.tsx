import React, { useRef } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2 } from 'lucide-react';

interface Section1FileInputProps {
  fileName: string;
  sheetName: string;
  sheetNames: string[];
  totalRows: number;
  totalCols: number;
  onFileUpload: (file: File) => void;
  onSheetChange: (name: string) => void;
  onLoadSample: () => void;
  onShowTip: (key: string, e: React.MouseEvent) => void;
}

export const Section1FileInput: React.FC<Section1FileInputProps> = ({
  fileName,
  sheetName,
  sheetNames,
  totalRows,
  totalCols,
  onFileUpload,
  onSheetChange,
  onLoadSample,
  onShowTip,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <section id="blk-file" className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-base font-bold text-[#0A3143] flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-[#0A3143] text-white flex items-center justify-center font-mono text-xs">
            1
          </span>
          <span>ไฟล์ผลทดสอบ (Experimental Data)</span>
          <span
            className="tip-icon"
            onClick={(e) => onShowTip('sec1', e)}
            role="button"
            title="คำอธิบาย"
          >
            i
          </span>
        </h2>
        {fileName && (
          <span className="badge text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>พร้อมวิเคราะห์</span>
          </span>
        )}
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-[#E2D9CE] hover:border-[#800020] rounded-md p-6 text-center cursor-pointer bg-[#FDFBF7] hover:bg-[#F8F5EE] transition-all group"
      >
        <Upload className="w-7 h-7 mx-auto text-[#5C6470] group-hover:text-[#800020] transition-colors mb-2" />
        <strong className="block text-sm text-[#1A202C] font-semibold">
          คลิกเพื่อเลือกไฟล์ หรือ ลากไฟล์มาวางที่นี่
        </strong>
        <span className="block text-xs text-[#5C6470] mt-1 font-mono">
          รองรับ .xlsx · .xls · .csv จากเครื่องบันทึกข้อมูล (Data Logger)
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt,.xlsx,.xls"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onFileUpload(e.target.files[0])}
        />
      </div>

      {/* Active File Info or Sample Loader */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#E2D9CE]/60 text-xs">
        {fileName ? (
          <div className="flex items-center gap-2 font-mono text-[#0A3143]">
            <FileSpreadsheet className="w-4 h-4 text-[#800020]" />
            <span className="font-semibold">{fileName}</span>
            <span className="text-[#5C6470]">
              ({totalRows.toLocaleString()} แถว, {totalCols} คอลัมน์)
            </span>
          </div>
        ) : (
          <span className="text-[#5C6470]">ยังไม่มีการโหลดไฟล์</span>
        )}

        <button
          type="button"
          onClick={onLoadSample}
          className="text-xs font-semibold text-[#800020] hover:underline flex items-center gap-1"
        >
          <span>โหลดข้อมูลตัวอย่าง (TR-All-YX-X0.0MLR)</span>
        </button>
      </div>

      {/* Sheet Selector (if multiple sheets) */}
      {sheetNames.length > 1 && (
        <div className="pt-2">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>แผ่นงาน (Sheet)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('sheet', e)}>i</span>
          </label>
          <select
            value={sheetName}
            onChange={(e) => onSheetChange(e.target.value)}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white"
          >
            {sheetNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      )}
    </section>
  );
};
