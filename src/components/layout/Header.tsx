import React from 'react';
import { Shield, Sparkles, BookOpen, Compass, Activity, FileSpreadsheet, Layers, Sliders } from 'lucide-react';

interface HeaderProps {
  activeTab: 'cockpit' | 'report';
  onTabChange: (tab: 'cockpit' | 'report') => void;
  onNavClick: (id: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange, onNavClick }) => {
  return (
    <>
      {/* Top Academic Banner */}
      <div className="bg-[#0A3143] text-slate-100 px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs font-mono tracking-wider uppercase flex justify-between items-center border-b-2 border-[#800020] overflow-hidden">
        <div className="flex items-center gap-1.5 sm:gap-2 font-semibold truncate">
          <Shield className="w-3.5 h-3.5 text-slate-200 shrink-0" />
          <span className="truncate">CAMBRIDGE &amp; NATURE JOURNAL EDITORIAL SPECIFICATION</span>
        </div>
        <div className="text-slate-400 text-[11px] hidden sm:block shrink-0">
          ACADEMIC &amp; RESEARCH EDITION · 2026
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-[#E2D9CE] py-4">
        <div className="max-w-[1540px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#0A3143]">
                  P-Y Curve Pro
                </h1>
                <span className="text-xs font-mono font-semibold bg-[#FBF0F2] text-[#800020] px-2.5 py-0.5 rounded-full border border-[#800020]/30">
                  v2.4 React + Vite
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#5C6470] mt-1 font-sans">
                การวิเคราะห์พฤติกรรมเสาเข็มรับแรงด้านข้างและสมการความสัมพันธ์ดิน-เสาเข็ม (P-Y Curves) จากผลทดสอบเสาเข็มจำลอง
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#5C6470] bg-[#F4EFE6] px-3 py-1.5 rounded border border-[#E2D9CE] self-start sm:self-auto">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
              <span>100% Core Engine Active</span>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Navigation Menu */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2D9CE] shadow-sm no-print" aria-label="เมนูนำทาง">
        <div className="w-full max-w-[1540px] mx-auto px-2 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-2 overflow-x-hidden sm:overflow-x-auto py-2 scrollbar-none">
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('cockpit')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold rounded transition-all ${
                activeTab === 'cockpit'
                  ? 'bg-[#0A3143] text-white shadow-sm'
                  : 'text-[#5C6470] hover:text-[#0A3143] hover:bg-[#F4EFE6]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">แดชบอร์ด &amp; วิเคราะห์</span>
              <span className="sm:hidden inline">แดชบอร์ด</span>
            </button>

            {activeTab === 'cockpit' && (
              <>
                <div className="h-4 w-px bg-[#E2D9CE] mx-0.5 sm:mx-1 hidden sm:block"></div>
                <button
                  type="button"
                  onClick={() => onNavClick('sec0')}
                  className="hidden md:flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-[#5C6470] hover:text-[#0A3143] hover:bg-[#F4EFE6] whitespace-nowrap transition-colors"
                >
                  <BookOpen className="w-3 h-3 text-[#800020]" />
                  <span>0. แผนผัง</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavClick('blk-file')}
                  className="hidden md:flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-[#5C6470] hover:text-[#0A3143] hover:bg-[#F4EFE6] whitespace-nowrap transition-colors"
                >
                  <FileSpreadsheet className="w-3 h-3" />
                  <span>1. ไฟล์</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavClick('blk-dir')}
                  className="hidden md:flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-[#5C6470] hover:text-[#0A3143] hover:bg-[#F4EFE6] whitespace-nowrap transition-colors"
                >
                  <Compass className="w-3 h-3" />
                  <span>2. ทิศทาง</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavClick('blk-cf')}
                  className="hidden lg:flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-[#5C6470] hover:text-[#0A3143] hover:bg-[#F4EFE6] whitespace-nowrap transition-colors"
                >
                  <Sliders className="w-3 h-3" />
                  <span>3. เสาเข็ม</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavClick('blk-method')}
                  className="hidden lg:flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-[#5C6470] hover:text-[#0A3143] hover:bg-[#F4EFE6] whitespace-nowrap transition-colors"
                >
                  <Layers className="w-3 h-3" />
                  <span>4. M(z)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavClick('blk-plots')}
                  className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-[#5C6470] hover:text-[#0A3143] hover:bg-[#F4EFE6] whitespace-nowrap transition-colors"
                >
                  <Activity className="w-3 h-3 text-[#0A3143]" />
                  <span>กราฟ</span>
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('report')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-bold rounded transition-all border ${
                activeTab === 'report'
                  ? 'bg-[#800020] text-white border-[#800020] shadow-sm'
                  : 'bg-[#FBF0F2] text-[#800020] border-[#800020]/30 hover:bg-[#800020] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">4. รายงานวิธีคำนวณละเอียด (A4)</span>
              <span className="sm:hidden inline">รายงานละเอียด (A4)</span>
              <span className={`hidden md:inline text-[10px] uppercase font-mono px-1.5 py-0.2 rounded-full ${activeTab === 'report' ? 'bg-white/20 text-white' : 'bg-[#800020]/10 text-[#800020]'}`}>
                Publication
              </span>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};
