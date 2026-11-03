import React, { useState, useEffect } from 'react';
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
  // Format helper for scientific power representation (e.g. 2.536 * 10^-8)
  const formatRawFromNumber = (num: number): string => {
    if (!num || num <= 0 || !isFinite(num)) return '2.536 * 10^-8';
    const s = num.toExponential();
    const [b, e] = s.split('e');
    const bFormatted = parseFloat(parseFloat(b).toFixed(6)).toString();
    const eInt = parseInt(e, 10);
    return `${bFormatted} * 10^${eInt}`;
  };

  const [rawText, setRawText] = useState<string>(() => formatRawFromNumber(params.I));

  const parseScientific = (s: string): number | null => {
    if (!s) return null;
    const clean = s.trim().replace(/\s+/g, '').replace(/[()]/g, '');
    const m = clean.match(/^([+-]?\d*\.?\d+)(?:(?:[*xX×]?10(?:\^|\*\*)?([+-]?\d+))|[eE]([+-]?\d+))?$/);
    if (m) {
      const b = parseFloat(m[1]);
      const e = m[2] !== undefined ? parseInt(m[2], 10) : (m[3] !== undefined ? parseInt(m[3], 10) : 0);
      return b * Math.pow(10, e);
    }
    const n = parseFloat(clean);
    return isFinite(n) ? n : null;
  };

  // Sync when params.I changes from external source (e.g. sample data load or calculator modal)
  useEffect(() => {
    if (params.I && params.I > 0 && isFinite(params.I)) {
      const currentParsed = parseScientific(rawText);
      if (currentParsed === null || Math.abs(currentParsed - params.I) / params.I > 1e-6) {
        setRawText(formatRawFromNumber(params.I));
      }
    }
  }, [params.I]);

  const handleRawChange = (txt: string) => {
    setRawText(txt);
    const parsed = parseScientific(txt);
    if (parsed !== null && parsed > 0 && isFinite(parsed)) {
      onParamChange('I', parsed);
    }
  };

  const handleBlur = () => {
    const parsed = parseScientific(rawText);
    if (parsed === null || parsed <= 0 || !isFinite(parsed)) {
      setRawText(formatRawFromNumber(params.I));
    }
  };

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

      {/* Pile Geometric & Mechanical Properties (E, D, L) */}
      <div className="grid grid-cols-3 gap-3">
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

      {/* Dedicated Enhanced Scientific Input for I (m⁴) */}
      <div id="I" className="bg-[#FDFBF7] border border-[#E2D9CE] rounded-md p-3 space-y-1.5">
        <label className="text-xs font-semibold text-[#0A3143] flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span>โมเมนต์ความเฉื่อย I (m⁴)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('I', e)}>i</span>
          </span>
        </label>

        <input
          type="text"
          value={rawText}
          onChange={(e) => handleRawChange(e.target.value)}
          onBlur={handleBlur}
          placeholder="2.536 * 10^-8"
          className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C] focus:ring-1 focus:ring-[#800020]"
        />

        <div className="flex items-center justify-between text-[11px] text-[#5C6470] flex-wrap gap-1">
          <span>รองรับ: <code>2.536 * 10^-8</code>, <code>2.536 x 10^-8</code>, <code>2.536e-8</code></span>
          <span className="font-mono text-xs text-[#0A3143] font-semibold whitespace-nowrap">
            = {params.I && isFinite(params.I) && params.I > 0 ? params.I.toExponential(3) : '2.536e-8'} m⁴
          </span>
        </div>
      </div>
    </section>
  );
};
