import React, { useState } from 'react';
import { figuresList, symbolSummaryRows } from '../../data/figuresData';
import { ChevronDown, ChevronUp, Info, ExternalLink } from 'lucide-react';

interface Section0VariablesProps {
  onJumpToField: (targetId: string) => void;
}

export const Section0Variables: React.FC<Section0VariablesProps> = ({ onJumpToField }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMarker, setActiveMarker] = useState<{ figId: string; markerIdx: number } | null>(null);

  return (
    <details
      id="sec0"
      open={isOpen}
      onToggle={(e) => setIsOpen((e.target as HTMLDetailsElement).open)}
      className="bg-white border border-[#E2D9CE] rounded-md shadow-sm mb-6 transition-all"
    >
      <summary className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none bg-[#FDFBF7] hover:bg-[#F8F5EE] border-b border-[#E2D9CE]/60">
        <div className="flex items-center gap-3">
          <span className="w-6 h-6 rounded bg-[#800020] text-white flex items-center justify-center font-bold text-xs font-mono">
            0
          </span>
          <div>
            <h2 className="font-serif text-lg font-bold text-[#0A3143]">
              ค่าและตัวแปรในโปรแกรม (Variable Schematics &amp; Setup)
            </h2>
            <p className="text-xs text-[#5C6470] font-sans">
              มาจากอุปกรณ์ส่วนไหนของชุดทดสอบ และวัดมาอย่างไร
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#800020]">
          {isOpen ? (
            <>
              <span>ซ่อน</span>
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              <span>แสดง</span>
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </div>
      </summary>

      <div className="p-4 sm:p-6 space-y-6">
        <p className="text-xs sm:text-sm text-[#5C6470] leading-relaxed bg-[#F4EFE6] p-3.5 rounded border border-[#E2D9CE]">
          รูปด้านล่างมาจากสไลด์วิทยานิพนธ์ของชุดทดสอบเสาเข็มจำลองแรงด้านข้างสองทิศ ป้ายสีน้ำเงินบนรูปคือสัญลักษณ์ของค่าที่กรอกในโปรแกรม
          ชี้เมาส์ที่รายการเพื่อดูตำแหน่งบนรูป และกดป้ายในรายการเพื่อไปยังช่องกรอกนั้น
        </p>

        {/* Figures Grid */}
        <div className="figs">
          {figuresList.map((fig) => {
            const fs = Math.round(fig.W / 38);

            return (
              <figure key={fig.id} className="fig">
                <div className="figimg relative overflow-hidden bg-white">
                  <svg
                    viewBox={`0 0 ${fig.W} ${fig.H}`}
                    role="img"
                    aria-label={fig.title}
                    className="w-full h-auto block"
                  >
                    <image href={fig.base64Src} x="0" y="0" width={fig.W} height={fig.H} />
                    {fig.markers.map((m, k) => {
                      const isHovered =
                        activeMarker?.figId === fig.id && activeMarker?.markerIdx === k;
                      const w = Math.max(fs * 1.2, m.text.length * fs * 0.62 + fs * 0.9);
                      const h = fs * 1.55;

                      return (
                        <g
                          key={k}
                          className={`mk ${isHovered ? 'on' : ''}`}
                          onMouseEnter={() => setActiveMarker({ figId: fig.id, markerIdx: k })}
                          onMouseLeave={() => setActiveMarker(null)}
                        >
                          {/* Pointer line */}
                          <line
                            x1={m.targetX}
                            y1={m.targetY}
                            x2={m.labelX}
                            y2={m.labelY}
                            className={isHovered ? 'stroke-[#800020]' : 'stroke-[#0A3143]'}
                            strokeWidth={3}
                          />
                          {/* Target circle */}
                          <circle
                            cx={m.targetX}
                            cy={m.targetY}
                            r={Math.round(fs * 0.28)}
                            className={`tgt ${isHovered ? 'fill-white stroke-[#800020]' : 'fill-white stroke-[#0A3143]'}`}
                            strokeWidth={4}
                          />
                          {/* Label tag */}
                          <rect
                            x={m.labelX - w / 2}
                            y={m.labelY - h / 2}
                            width={w}
                            height={h}
                            rx={Math.round(fs * 0.3)}
                            className={isHovered ? 'fill-[#800020]' : 'fill-[#0A3143]'}
                            stroke="#fff"
                            strokeWidth={3}
                          />
                          <text
                            x={m.labelX}
                            y={m.labelY + fs * 0.38}
                            fontSize={fs}
                            fill="#fff"
                            fontWeight="600"
                            textAnchor="middle"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {m.text}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <figcaption className="p-3 bg-[#FDFBF7] border-t border-[#E2D9CE]">
                  <b className="text-sm font-serif text-[#0A3143]">{fig.title}</b>
                  <small className="text-xs text-[#5C6470] font-sans">{fig.srcTitle}</small>
                </figcaption>

                {/* Legend list */}
                <ul className="leg p-2.5 space-y-1">
                  {fig.legend.map((leg, k) => {
                    const isHovered =
                      activeMarker?.figId === fig.id && activeMarker?.markerIdx === k;

                    return (
                      <li
                        key={k}
                        className={`flex items-start justify-between gap-2 p-1.5 rounded transition-colors ${
                          isHovered ? 'bg-[#FBF0F2]' : 'hover:bg-[#F4EFE6]'
                        }`}
                        onMouseEnter={() => setActiveMarker({ figId: fig.id, markerIdx: k })}
                        onMouseLeave={() => setActiveMarker(null)}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            {leg.targetId ? (
                              <button
                                type="button"
                                onClick={() => onJumpToField(leg.targetId!)}
                                className="pill text-[11px]"
                                title="ไปที่ช่องกรอก"
                              >
                                {leg.code}
                              </button>
                            ) : (
                              <span className="font-mono font-bold text-xs text-[#0A3143]">
                                {leg.code}
                              </span>
                            )}
                            <span className="text-xs font-semibold text-[#1A202C]">
                              {leg.title}
                            </span>
                          </div>
                          <small className="text-[11px] text-[#5C6470] block mt-0.5">
                            {leg.desc}
                          </small>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </figure>
            );
          })}
        </div>

        {/* Symbol Summary Table */}
        <div className="mt-8">
          <h3 className="font-serif text-base font-bold text-[#0A3143] mb-3">
            ตารางสรุปที่มาของตัวแปรในโปรแกรม (Variable Parameter Reference)
          </h3>
          <div className="overflow-x-auto rounded border border-[#E2D9CE]">
            <table className="sumtbl m-0">
              <thead>
                <tr>
                  <th className="w-24">สัญลักษณ์</th>
                  <th>ช่องในโปรแกรม</th>
                  <th>มาจากอุปกรณ์ / วิธีหา</th>
                  <th>ค่าจากวิทยานิพนธ์</th>
                </tr>
              </thead>
              <tbody>
                {symbolSummaryRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FDFBF7]">
                    <td>
                      <button
                        type="button"
                        onClick={() => onJumpToField(row.targetId)}
                        className="pill"
                      >
                        {row.symbol}
                      </button>
                    </td>
                    <td className="font-medium text-[#1A202C]">{row.name}</td>
                    <td className="text-[#5C6470]">{row.source}</td>
                    <td className="v">{row.thesisVal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Note block */}
        <div className="bg-[#FFFBEB] border border-[#FDE68A] p-3.5 rounded text-xs text-[#92400E] leading-relaxed flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
          <div>
            <b>ข้อควรตรวจ:</b> รูปตำแหน่ง gauge ในสไลด์ระบุว่า LSG1 อยู่ที่ผิวดิน แล้วต่อด้วย 5, 10,
            20, 30 … 80 cm แต่ชื่อคอลัมน์ในไฟล์ Excel ระบุเป็น 0.05, 0.10, 0.20, 0.25, 0.35 … 0.85
            m ความลึกที่ใช้มีผลต่อ M(z) และ p-y curve โดยตรง แก้ความลึกของแต่ละ gauge ได้ในข้อ 2
          </div>
        </div>
      </div>
    </details>
  );
};
