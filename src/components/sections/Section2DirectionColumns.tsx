import React from 'react';
import { Direction, ColInfo, SheetGroup, DirectionMap } from '../../types';
import { Compass, CheckSquare, Square } from 'lucide-react';

interface Section2Props {
  dir: Direction;
  cols: ColInfo[];
  groups: SheetGroup[];
  map: DirectionMap | null;
  onDirChange: (d: Direction) => void;
  onMapFieldChange: (field: 'F' | 'Y' | 'grp', val: number) => void;
  onGaugeToggle: (k: number, on: boolean) => void;
  onGaugeDepthChange: (k: number, depth: number) => void;
  onShiftDepths: (offset: number) => void;
  onResetDepths: () => void;
  onShowTip: (key: string, e: React.MouseEvent) => void;
}

export const Section2DirectionColumns: React.FC<Section2Props> = ({
  dir,
  cols,
  groups,
  map,
  onDirChange,
  onMapFieldChange,
  onGaugeToggle,
  onGaugeDepthChange,
  onShiftDepths,
  onResetDepths,
  onShowTip,
}) => {
  const currentGroup = map && groups[map.grp] ? groups[map.grp] : null;

  return (
    <section id="blk-dir" className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-base font-bold text-[#0A3143] flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-[#0A3143] text-white flex items-center justify-center font-mono text-xs">
            2
          </span>
          <span>ทิศทางและช่องสัญญาณ (Channel Mapping)</span>
          <span className="tip-icon" onClick={(e) => onShowTip('sec2', e)}>i</span>
        </h2>
      </div>

      {/* Direction Selection */}
      <div>
        <label className="text-xs font-semibold text-[#1A202C] block mb-1.5">
          ทิศทางการให้แรงด้านข้าง (Loading Direction)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className={`flex items-center justify-center gap-2 p-2 rounded border cursor-pointer font-semibold text-xs transition-all ${
            dir === 'NS' ? 'bg-[#0A3143] text-white border-[#0A3143]' : 'bg-[#FDFBF7] text-[#5C6470] border-[#E2D9CE] hover:bg-[#F4EFE6]'
          }`}>
            <input
              type="radio"
              name="direction"
              value="NS"
              checked={dir === 'NS'}
              onChange={() => onDirChange('NS')}
              className="hidden"
            />
            <span>ทิศ N-S (Y-direction)</span>
          </label>

          <label className={`flex items-center justify-center gap-2 p-2 rounded border cursor-pointer font-semibold text-xs transition-all ${
            dir === 'EW' ? 'bg-[#0A3143] text-white border-[#0A3143]' : 'bg-[#FDFBF7] text-[#5C6470] border-[#E2D9CE] hover:bg-[#F4EFE6]'
          }`}>
            <input
              type="radio"
              name="direction"
              value="EW"
              checked={dir === 'EW'}
              onChange={() => onDirChange('EW')}
              className="hidden"
            />
            <span>ทิศ E-W (X-direction)</span>
          </label>
        </div>
      </div>

      {/* Load Cell & LVDT Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div id="colF">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>แรงที่หัวเสา F (N)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('colF', e)}>i</span>
          </label>
          <select
            value={map?.F ?? -1}
            onChange={(e) => onMapFieldChange('F', parseInt(e.target.value, 10))}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
          >
            {cols.map((c, idx) => (
              <option key={idx} value={idx}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div id="colY">
          <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
            <span>การเคลื่อนตัวหัวเสา yₕ (mm)</span>
            <span className="tip-icon" onClick={(e) => onShowTip('colY', e)}>i</span>
          </label>
          <select
            value={map?.Y ?? -1}
            onChange={(e) => onMapFieldChange('Y', parseInt(e.target.value, 10))}
            className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
          >
            {cols.map((c, idx) => (
              <option key={idx} value={idx}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Strain Gauge Group */}
      <div id="grp">
        <label className="text-xs font-semibold text-[#1A202C] flex items-center justify-between mb-1">
          <span>ชุด Strain Gauge ที่วิเคราะห์</span>
          <span className="tip-icon" onClick={(e) => onShowTip('grp', e)}>i</span>
        </label>
        <select
          value={map?.grp ?? 0}
          onChange={(e) => onMapFieldChange('grp', parseInt(e.target.value, 10))}
          className="w-full text-xs font-mono p-2 border border-[#E2D9CE] rounded bg-white text-[#1A202C]"
        >
          {groups.map((g, idx) => (
            <option key={idx} value={idx}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      {/* Dynamic Gauge List with Depth Editor */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-[#1A202C]">
            ตำแหน่งความลึกของ Gauge แต่ละระดับ (m)
          </label>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onShiftDepths(-0.05)}
              className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#F4EFE6] hover:bg-[#E2D9CE] text-[#0A3143] border border-[#E2D9CE]"
              title="หักระยะโผล่เหนือดินออก 5 cm"
            >
              หักเหนือดิน -0.05m
            </button>
            <button
              type="button"
              onClick={onResetDepths}
              className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#F4EFE6] hover:bg-[#E2D9CE] text-[#5C6470] border border-[#E2D9CE]"
            >
              รีเซ็ตเดิม
            </button>
          </div>
        </div>

        <div id="gauges" className="max-h-64 overflow-y-auto border border-[#E2D9CE] rounded bg-[#FDFBF7] p-1 divide-y divide-[#E2D9CE]/60">
          {currentGroup ? (
            currentGroup.items.map((k) => {
              const c = cols[k];
              const st = map?.gauges[k] ?? { on: true, depth: 0 };

              return (
                <div key={k} className={`g ${st.on ? '' : 'off'}`}>
                  <input
                    type="checkbox"
                    checked={st.on}
                    onChange={(e) => onGaugeToggle(k, e.target.checked)}
                    className="rounded border-[#E2D9CE] text-[#800020] focus:ring-[#800020]"
                  />
                  <span title={`${c.name}${c.nz ? '' : ' (ค่าเป็นศูนย์ทั้งหมด)'}`}>
                    <i>{c.L}</i>
                    {c.name}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={st.depth}
                    onChange={(e) => onGaugeDepthChange(k, parseFloat(e.target.value) || 0)}
                    className="font-mono text-xs"
                  />
                </div>
              );
            })
          ) : (
            <p className="p-3 text-xs text-[#5C6470] text-center font-mono">
              ไม่พบชุด Strain Gauge ในทิศทางนี้
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
