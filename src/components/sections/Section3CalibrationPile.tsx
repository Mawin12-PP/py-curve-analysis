import React from 'react';
import { AnalysisParams } from '../../types';

interface Section3Props {
  params: AnalysisParams;
  onParamChange: <K extends keyof AnalysisParams>(key: K, value: AnalysisParams[K]) => void;
  onShowTip: (key: string, e: React.MouseEvent) => void;
}

export const Section3CalibrationPile: React.FC<Section3Props> = ({
  params,
  onParamChange,
  onShowTip,
}) => {
  return (
    <section id="blk-cf" className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-base font-bold text-[#0A3143] flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-[#0A3143] text-white flex items-center justify-center font-mono text-xs">
            3
          </span>
          <span>Calibration factor และคุณสมบัติเสาเข็ม</span>
          <span className="tip-icon" onClick={(e) => onShowTip('sec3', e)}>i</span>
        </h2>
      </div>

      {/* CF Inputs */}
      <div className="grid grid-cols-2 gap-3">
        <div id="cfNS">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>CF ทิศ N-S (N·m/µε)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('cfNS', e)}>i</span>
          </label>
          <input
            type="number"
            step="any"
            value={params.cfNS}
            onChange={(e) => onParamChange('cfNS', parseFloat(e.target.value) || 0)}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
          />
        </div>

        <div id="cfEW">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>CF ทิศ E-W (N·m/µε)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('cfEW', e)}>i</span>
          </label>
          <input
            type="number"
            step="any"
            value={params.cfEW}
            onChange={(e) => onParamChange('cfEW', parseFloat(e.target.value) || 0)}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
          />
        </div>
      </div>

      {/* Pile Mechanical & Geometric Properties */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div id="E">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>E (GPa)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('E', e)}>i</span>
          </label>
          <input
            type="number"
            step="any"
            value={params.E}
            onChange={(e) => onParamChange('E', parseFloat(e.target.value) || 0)}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
          />
        </div>

        <div id="I">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>I (m⁴)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('I', e)}>i</span>
          </label>
          <input
            type="number"
            step="any"
            value={params.I}
            onChange={(e) => onParamChange('I', parseFloat(e.target.value) || 0)}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
          />
        </div>

        <div id="D">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>D นอก (m)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('D', e)}>i</span>
          </label>
          <input
            type="number"
            step="any"
            value={params.D}
            onChange={(e) => onParamChange('D', parseFloat(e.target.value) || 0)}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
          />
        </div>

        <div id="L">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>L ฝังดิน (m)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('L', e)}>i</span>
          </label>
          <input
            type="number"
            step="any"
            value={params.L}
            onChange={(e) => onParamChange('L', parseFloat(e.target.value) || 0)}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
          />
        </div>
      </div>
    </section>
  );
};
