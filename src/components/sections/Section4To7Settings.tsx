import React from 'react';
import { AnalysisParams } from '../../types';
import { Layers, Anchor, Compass, SlidersHorizontal, Sparkles } from 'lucide-react';

interface Section4To7Props {
  params: AnalysisParams;
  onParamChange: <K extends keyof AnalysisParams>(key: K, value: AnalysisParams[K]) => void;
  onAutoPickForces: () => void;
  onShowTip: (key: string, e: React.MouseEvent) => void;
}

export const Section4To7Settings: React.FC<Section4To7Props> = ({
  params,
  onParamChange,
  onAutoPickForces,
  onShowTip,
}) => {
  return (
    <>
      {/* Section 4: วิธีหา M(z) */}
      <section id="blk-method" className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-bold text-[#0A3143] flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-[#0A3143] text-white flex items-center justify-center font-mono text-xs">
              4
            </span>
            <span>วิธีหา M(z) และ p-y curve</span>
            <span className="tip-icon" onClick={(e) => onShowTip('method', e)}>i</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-[#1A202C] block mb-1">
              วิธีสร้างฟังก์ชัน M(z)
            </label>
            <select
              value={params.method}
              onChange={(e) => onParamChange('method', e.target.value as any)}
              className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
            >
              <option value="poly">Polynomial (least squares)</option>
              <option value="lin">Linear B-spline</option>
              <option value="cub">Cubic spline</option>
            </select>
          </div>

          {params.method === 'poly' && (
            <div>
              <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
                <span>ดีกรี polynomial (n)</span>
                <span className="tip-icon" onClick={(e) => onShowTip('deg', e)}>i</span>
              </label>
              <input
                type="number"
                min="2"
                max="8"
                value={params.deg}
                onChange={(e) => onParamChange('deg', parseInt(e.target.value, 10) || 3)}
                className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
              />
            </div>
          )}
        </div>
      </section>

      {/* Section 5: Boundary conditions */}
      <section id="blk-bc" className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-bold text-[#0A3143] flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-[#0A3143] text-white flex items-center justify-center font-mono text-xs">
              5
            </span>
            <span>Boundary condition ที่หัวเสาและผิวดิน</span>
            <span className="tip-icon" onClick={(e) => onShowTip('sec5', e)}>i</span>
          </h2>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#1A202C] flex items-center gap-1.5">
              <span>ระยะจุดให้แรงเหนือผิวดิน e (m)</span>
              <span className="tip-icon" onClick={(e) => onShowTip('e', e)}>i</span>
            </label>
            <input
              type="number"
              step="any"
              value={params.e}
              onChange={(e) => onParamChange('e', parseFloat(e.target.value) || 0)}
              className="w-28 text-xs font-mono p-1.5 border border-[#E2D9CE] rounded bg-white text-right"
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-[#E2D9CE]/60">
            <label className="flex items-center gap-2 text-xs text-[#1A202C] cursor-pointer">
              <input
                type="checkbox"
                checked={params.bcM}
                onChange={(e) => onParamChange('bcM', e.target.checked)}
                className="rounded border-[#E2D9CE] text-[#800020] focus:ring-[#800020]"
              />
              <span className="font-semibold">M(0) = −F·e</span>
              <span className="text-[#5C6470] text-[11px]">(โมเมนต์ผิวดินจากแรงเยื้องศูนย์)</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[#1A202C] cursor-pointer">
              <input
                type="checkbox"
                checked={params.bcV}
                onChange={(e) => onParamChange('bcV', e.target.checked)}
                className="rounded border-[#E2D9CE] text-[#800020] focus:ring-[#800020]"
              />
              <span className="font-semibold">V(0) = F</span>
              <span className="text-[#5C6470] text-[11px]">(แรงเฉือนที่ผิวดินเท่ากับแรงหัวเสา)</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[#1A202C] cursor-pointer">
              <input
                type="checkbox"
                checked={params.bcTip}
                onChange={(e) => onParamChange('bcTip', e.target.checked)}
                className="rounded border-[#E2D9CE] text-[#800020] focus:ring-[#800020]"
              />
              <span className="font-semibold">p(0) = 0</span>
              <span className="text-[#5C6470] text-[11px]">(แรงต้านดินที่ผิวดินเท่ากับศูนย์)</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E2D9CE]/60">
            <div>
              <label className="text-[11px] font-semibold text-[#1A202C] block mb-1">
                ความสูง LVDT เหนือดิน h (m)
              </label>
              <input
                type="number"
                step="any"
                value={params.hL}
                onChange={(e) => onParamChange('hL', parseFloat(e.target.value) || 0)}
                className="w-full text-xs font-mono p-1.5 border border-[#E2D9CE] rounded bg-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#1A202C] block mb-1">
                จุดหมุน z₀ ที่ y=0 (m)
              </label>
              <input
                type="number"
                step="any"
                value={params.z0}
                onChange={(e) => onParamChange('z0', parseFloat(e.target.value) || 0)}
                className="w-full text-xs font-mono p-1.5 border border-[#E2D9CE] rounded bg-white"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: แรงที่ต้องการดู */}
      <section className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-bold text-[#0A3143] flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-[#0A3143] text-white flex items-center justify-center font-mono text-xs">
              6
            </span>
            <span>แรงที่ต้องการดู (Forces of Interest)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('forces', e)}>i</span>
          </h2>
          <button
            type="button"
            onClick={onAutoPickForces}
            className="text-[11px] font-semibold text-[#800020] hover:underline"
          >
            เลือกแรงอัตโนมัติ
          </button>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#1A202C] block mb-1">
            ค่าแรง คั่นด้วยจุลภาค (N)
          </label>
          <input
            type="text"
            value={params.forcesStr}
            onChange={(e) => onParamChange('forcesStr', e.target.value)}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
            placeholder="110, 220, 330, 440"
          />
        </div>
      </section>

      {/* Section 7: P-Y curve */}
      <section className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-bold text-[#0A3143] flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-[#0A3143] text-white flex items-center justify-center font-mono text-xs">
              7
            </span>
            <span>P-Y curve Configuration</span>
            <span className="tip-icon" onClick={(e) => onShowTip('pyz', e)}>i</span>
          </h2>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#1A202C] block mb-1">
              ความลึกที่ต้องการดูเส้น p-y คั่นด้วยจุลภาค (m)
            </label>
            <input
              type="text"
              value={params.pyzStr}
              onChange={(e) => onParamChange('pyzStr', e.target.value)}
              className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
              placeholder="0.05, 0.1, 0.2, 0.3, 0.4"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
              <span>จำนวนขั้นแรงสำหรับสร้างเส้น p-y</span>
              <span className="tip-icon" onClick={(e) => onShowTip('nsteps', e)}>i</span>
            </label>
            <input
              type="number"
              min="10"
              max="100"
              value={params.nsteps}
              onChange={(e) => onParamChange('nsteps', parseInt(e.target.value, 10) || 30)}
              className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
            />
          </div>
        </div>
      </section>
    </>
  );
};
