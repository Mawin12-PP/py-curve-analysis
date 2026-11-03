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
  // Scientific notation mode state for I (m⁴)
  const [iMode, setIMode] = useState<'sci' | 'raw'>('sci'); // 'sci' = คูณเลขยกกำลัง, 'raw' = พิมพ์อิสระ
  const [localBase, setLocalBase] = useState<string>(() => {
    if (!params.I || params.I <= 0 || !isFinite(params.I)) return '2.536';
    const s = params.I.toExponential();
    return parseFloat(s.split('e')[0]).toString();
  });
  const [localExp, setLocalExp] = useState<number>(() => {
    if (!params.I || params.I <= 0 || !isFinite(params.I)) return -8;
    return parseInt(params.I.toExponential().split('e')[1], 10);
  });
  const [rawText, setRawText] = useState<string>(() => {
    if (!params.I || params.I <= 0 || !isFinite(params.I)) return '2.536 * 10^-8';
    return `${localBase} * 10^${localExp}`;
  });

  // Sync when params.I changes from external calculations or sample data
  useEffect(() => {
    if (params.I && params.I > 0 && isFinite(params.I)) {
      const s = params.I.toExponential();
      const [bStr, eStr] = s.split('e');
      const bNum = parseFloat(bStr).toString();
      const eNum = parseInt(eStr, 10);
      setLocalBase(bNum);
      setLocalExp(eNum);
      setRawText(`${bNum} * 10^${eNum}`);
    }
  }, [params.I]);

  const handleBaseChange = (val: string) => {
    setLocalBase(val);
    const n = parseFloat(val);
    if (isFinite(n) && n > 0) {
      onParamChange('I', n * Math.pow(10, localExp));
    }
  };

  const handleExpChange = (val: number) => {
    setLocalExp(val);
    const n = parseFloat(localBase);
    if (isFinite(n) && n > 0) {
      onParamChange('I', n * Math.pow(10, val));
    }
  };

  const parseScientific = (s: string): number | null => {
    const clean = s.trim().replace(/\s+/g, '');
    const m = clean.match(/^([+-]?\d*\.?\d+)(?:(?:[*xX×]?10(?:\^|\*\*)?([+-]?\d+))|[eE]([+-]?\d+))?$/);
    if (m) {
      const b = parseFloat(m[1]);
      const e = m[2] !== undefined ? parseInt(m[2], 10) : (m[3] !== undefined ? parseInt(m[3], 10) : 0);
      return b * Math.pow(10, e);
    }
    const n = parseFloat(clean);
    return isFinite(n) ? n : null;
  };

  const handleRawChange = (txt: string) => {
    setRawText(txt);
    const parsed = parseScientific(txt);
    if (parsed !== null && parsed > 0) {
      onParamChange('I', parsed);
      const s = parsed.toExponential();
      const [b, e] = s.split('e');
      setLocalBase(parseFloat(b).toString());
      setLocalExp(parseInt(e, 10));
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
      <div id="I" className="bg-[#FDFBF7] border border-[#E2D9CE] rounded-md p-3 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#0A3143] flex items-center gap-1.5">
            <span>โมเมนต์ความเฉื่อย I (m⁴)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('I', e)}>i</span>
          </label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIMode('sci')}
              className={`px-2 py-0.5 rounded text-[10.5px] font-medium transition-colors ${
                iMode === 'sci'
                  ? 'bg-[#800020] text-white shadow-xs'
                  : 'bg-[#F4EFE6] text-[#5C6470] hover:text-[#0A3143]'
              }`}
            >
              คูณเลขยกกำลัง (× 10ⁿ)
            </button>
            <button
              type="button"
              onClick={() => setIMode('raw')}
              className={`px-2 py-0.5 rounded text-[10.5px] font-medium transition-colors ${
                iMode === 'raw'
                  ? 'bg-[#800020] text-white shadow-xs'
                  : 'bg-[#F4EFE6] text-[#5C6470] hover:text-[#0A3143]'
              }`}
            >
              พิมพ์อิสระ (*10^-8)
            </button>
          </div>
        </div>

        {iMode === 'sci' ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <span className="text-[10px] text-[#5C6470] block mb-0.5">ตัวคูณด้านหน้า (Base)</span>
                <input
                  type="number"
                  step="any"
                  value={localBase}
                  onChange={(e) => handleBaseChange(e.target.value)}
                  placeholder="2.536"
                  className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C] focus:ring-1 focus:ring-[#800020]"
                />
              </div>
              <div className="pt-4 font-mono font-bold text-sm text-[#0A3143] whitespace-nowrap">
                × 10
              </div>
              <div className="w-24">
                <span className="text-[10px] text-[#5C6470] block mb-0.5">เลขยกกำลัง (Exp)</span>
                <input
                  type="number"
                  step="1"
                  value={localExp}
                  onChange={(e) => handleExpChange(parseInt(e.target.value, 10) || 0)}
                  placeholder="-8"
                  className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C] text-center focus:ring-1 focus:ring-[#800020]"
                />
              </div>
            </div>

            {/* Quick Preset Buttons for Common Powers */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-[#E2D9CE]/60 text-[11px]">
              <div className="flex items-center gap-1.5 text-[#5C6470]">
                <span>กำลังพบบ่อย:</span>
                {[-8, -7, -6, -5].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleExpChange(p)}
                    className={`px-1.5 py-0.5 rounded font-mono text-[10.5px] transition-colors ${
                      localExp === p
                        ? 'bg-[#800020] text-white font-bold'
                        : 'bg-[#F4EFE6] text-[#0A3143] hover:bg-[#E2D9CE]'
                    }`}
                  >
                    10{p === -8 ? '⁻⁸' : p === -7 ? '⁻⁷' : p === -6 ? '⁻⁶' : '⁻⁵'}
                  </button>
                ))}
              </div>
              <div className="font-mono text-xs text-[#0A3143] font-semibold">
                = {localBase} × 10<sup>{localExp}</sup> m⁴
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <input
              type="text"
              value={rawText}
              onChange={(e) => handleRawChange(e.target.value)}
              placeholder="เช่น 2.536 * 10^-8 หรือ 2.536e-8"
              className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C] focus:ring-1 focus:ring-[#800020]"
            />
            <div className="flex items-center justify-between text-[11px] text-[#5C6470]">
              <span>รองรับ: <code>2.536 * 10^-8</code>, <code>2.536 x 10^-8</code>, <code>2.536e-8</code></span>
              <span className="font-mono text-xs text-[#0A3143] font-semibold">
                = {params.I.toExponential(3)} m⁴
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
