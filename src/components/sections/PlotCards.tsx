import React, { useEffect, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import { CalculationResults, Direction } from '../../types';
import { toCSV, toOriginPY, toOriginProf, toOriginParams } from '../../utils/calcEngine';
import { Download, Copy, FileText, Check, ChevronDown, ChevronUp } from 'lucide-react';

interface PlotCardsProps {
  results: CalculationResults | null;
  onOpenReport: () => void;
  onMethodChange?: (m: 'poly' | 'lin' | 'cub') => void;
}

export const PlotCards: React.FC<PlotCardsProps> = ({
  results,
  onOpenReport,
}) => {
  const pLoadRef = useRef<HTMLDivElement>(null);
  const pPyRef = useRef<HTMLDivElement>(null);
  const pMRef = useRef<HTMLDivElement>(null);
  const pVRef = useRef<HTMLDivElement>(null);
  const pPRef = useRef<HTMLDivElement>(null);
  const pYRef = useRef<HTMLDivElement>(null);

  const [copyMsg, setCopyMsg] = useState<string>('');
  const [tableFilter, setTableFilter] = useState<'hyp' | 'pow' | 'all'>('hyp');
  const [showPoints, setShowPoints] = useState<boolean>(true);
  const [methodOpen, setMethodOpen] = useState<boolean>(false);

  // Trigger Plotly plots when results update
  useEffect(() => {
    if (!results) return;

    const R = results;
    const { p, sel, dense, EI } = R;
    const zmax = Math.max(p.L, p.z0, ...R.gs.map(g => g.z));
    const top = -Math.max(p.e, p.hL);
    const zz: number[] = [];
    for (let k = 0; k <= 160; k++) zz.push(top + (zmax - top) * k / 160);
    if (!zz.includes(0)) zz.push(0);
    zz.sort((a, b) => a - b);

    const baseLayout = (title: string, xlab: string, ylab: string, yrev = false) => ({
      title: { text: title, font: { size: 13, family: 'Newsreader, Georgia, serif', color: '#0A3143' } },
      margin: { t: 34, r: 16, b: 36, l: 46 },
      xaxis: { title: { text: xlab, font: { size: 10.5 } }, gridcolor: '#EDE8DF', zerolinecolor: '#C8BFB0' },
      yaxis: { title: { text: ylab, font: { size: 10.5 } }, autorange: yrev ? ('reversed' as const) : true, gridcolor: '#EDE8DF', zerolinecolor: '#C8BFB0' },
      showlegend: false,
      hovermode: 'closest' as const,
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: '#FFFFFF',
    });

    const colors = ['#800020', '#0A3143', '#2563EB', '#D97706', '#059669', '#7C3AED', '#DB2777'];

    // 1. Plot Load vs Displacement
    if (pLoadRef.current) {
      const allY: number[] = [];
      const allF: number[] = [];
      for (let i = 0; i < R.F.length; i++) {
        if (isFinite(R.F[i]) && isFinite(R.Yv[i])) {
          allY.push(R.Yv[i]);
          allF.push(R.F[i]);
        }
      }
      const selY = sel.map(r => r.yh);
      const selF = sel.map(r => r.F);

      const data: any[] = [
        { x: allY, y: allF, mode: 'lines', line: { color: '#0A3143', width: 2 }, name: 'Curve' },
        { x: selY, y: selF, mode: 'markers', marker: { color: '#800020', size: 7 }, name: 'Selected' }
      ];
      Plotly.react(pLoadRef.current, data, baseLayout('แรง–การเคลื่อนตัวที่หัวเสา', 'การเคลื่อนตัว yₕ (mm)', 'แรงด้านข้าง F (N)'), { responsive: true, displayModeBar: false });
    }

    // 2. Plot P-Y Curves
    if (pPyRef.current) {
      const pyTraces: any[] = [];
      R.pyD.forEach((z, idx) => {
        const col = colors[idx % colors.length];
        const pts = dense.map(r => ({ y: r.Yz(z), p: r.Pz(z) / 1000 })).filter(pt => isFinite(pt.y) && isFinite(pt.p));
        const xs = pts.map(pt => pt.y);
        const ys = pts.map(pt => pt.p);

        pyTraces.push({
          x: xs,
          y: ys,
          mode: showPoints ? 'lines+markers' : 'lines',
          name: `z = ${z.toFixed(2)} m`,
          line: { color: col, width: 2 },
          marker: { size: 4 }
        });
      });

      const pyLayout = {
        ...baseLayout('P-Y Curves ตามระดับความลึก', 'การเคลื่อนตัวเสา y (mm)', 'แรงต้านทานดิน p (kN/m)'),
        showlegend: true,
        legend: { x: 1, y: 0, xanchor: 'right', yanchor: 'bottom', font: { size: 9.5 } }
      };
      Plotly.react(pPyRef.current, pyTraces, pyLayout, { responsive: true, displayModeBar: false });
    }

    // 3. Profiles M, V, p, y
    const renderProf = (el: HTMLDivElement | null, title: string, xlab: string, fn: (r: any, z: number) => number) => {
      if (!el) return;
      const traces: any[] = [];
      sel.forEach((r, idx) => {
        const col = colors[idx % colors.length];
        const xs = zz.map(z => fn(r, z));
        traces.push({
          x: xs,
          y: zz,
          mode: 'lines',
          name: `${Math.round(r.F)} N`,
          line: { color: col, width: 2 }
        });
      });
      Plotly.react(el, traces, baseLayout(title, xlab, 'ความลึก z (m)', true), { responsive: true, displayModeBar: false });
    };

    renderProf(pMRef.current, 'โมเมนต์ดัด M(z)', 'โมเมนต์ M (N·m)', (r, z) => r.Mz(z));
    renderProf(pVRef.current, 'แรงเฉือน V(z)', 'แรงเฉือน V (N)', (r, z) => r.Vz(z));
    renderProf(pPRef.current, 'แรงต้านดิน p(z)', 'แรงต้านดิน p (N/m)', (r, z) => r.Pz(z));
    renderProf(pYRef.current, 'การเคลื่อนตัว y(z)', 'การเคลื่อนตัว y (mm)', (r, z) => r.Yz(z));

  }, [results, showPoints]);

  const copyText = (txt: string, label: string) => {
    navigator.clipboard.writeText(txt).then(() => {
      setCopyMsg(`คัดลอก${label}แล้ว`);
      setTimeout(() => setCopyMsg(''), 2500);
    });
  };

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="space-y-6">
      {/* Chips Header */}
      {results && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="bg-white border border-[#E2D9CE] px-3 py-1.5 rounded shadow-sm">
            <span className="text-[#5C6470]">ทิศทาง: </span>
            <b className="text-[#0A3143] font-mono">{results.d === 'NS' ? 'N-S (Y-axis)' : 'E-W (X-axis)'}</b>
          </div>
          <div className="bg-white border border-[#E2D9CE] px-3 py-1.5 rounded shadow-sm">
            <span className="text-[#5C6470]">แรงสูงสุด: </span>
            <b className="text-[#800020] font-mono">{results.Fmax.toFixed(1)} N</b>
          </div>
          <div className="bg-white border border-[#E2D9CE] px-3 py-1.5 rounded shadow-sm">
            <span className="text-[#5C6470]">Gauges ใช้งาน: </span>
            <b className="text-[#0A3143] font-mono">{results.gs.length} ตัว</b>
          </div>
          <div className="bg-white border border-[#E2D9CE] px-3 py-1.5 rounded shadow-sm">
            <span className="text-[#5C6470]">EI เสาเข็ม: </span>
            <b className="text-[#0A3143] font-mono">{(results.EI).toFixed(1)} N·m²</b>
          </div>
          <div className="bg-white border border-[#E2D9CE] px-3 py-1.5 rounded shadow-sm">
            <span className="text-[#5C6470]">CF สอบเทียบ: </span>
            <b className="text-[#0A3143] font-mono">{results.CF} N·m/µε</b>
          </div>
        </div>
      )}

      {/* Card 1: Load vs Displacement */}
      <div className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm min-w-0 max-w-full overflow-hidden">
        <h3 className="font-serif text-base font-bold text-[#0A3143] mb-2 flex items-center justify-between">
          <span>แรง–การเคลื่อนตัวที่หัวเสา (Load vs Pile-head Displacement)</span>
          <small className="text-xs text-[#5C6470] font-sans font-normal">จุดสีแดง = ระดับแรงที่เลือกดู</small>
        </h3>
        <div ref={pLoadRef} className="w-full h-72 sm:h-80 min-w-0 max-w-full overflow-hidden">
          {!results && <div className="text-xs text-[#5C6470] p-12 text-center font-mono">กำลังประมวลผลข้อมูล…</div>}
        </div>
      </div>

      {/* Card 2: P-Y curve */}
      <div className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-3 min-w-0 max-w-full overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-serif text-base font-bold text-[#0A3143]">
            P-Y Curves ตามระดับความลึก (Soil Reaction vs Deflection)
          </h3>
          <div className="flex items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer text-[#1A202C]">
              <input
                type="checkbox"
                checked={showPoints}
                onChange={(e) => setShowPoints(e.target.checked)}
                className="rounded border-[#E2D9CE] text-[#800020] focus:ring-[#800020]"
              />
              <span>แสดงจุดข้อมูล</span>
            </label>
          </div>
        </div>

        <div ref={pPyRef} className="w-full h-80 sm:h-96 min-w-0 max-w-full overflow-hidden">
          {!results && <div className="text-xs text-[#5C6470] p-12 text-center font-mono">กำลังสร้างเส้นโค้ง P-Y…</div>}
        </div>

        {results?.pyData && Object.keys(results.pyData).length > 0 && (
          <div className="pt-3 border-t border-[#E2D9CE]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold font-serif text-[#0A3143]">
                📋 สรุปพารามิเตอร์แบบจำลองดิน (Soil Spring Parameters)
              </span>
              <div className="flex items-center gap-1 self-start sm:self-auto">
                <span className="text-[11px] text-[#5C6470] mr-1 hidden xs:inline">โมเดล:</span>
                <button
                  type="button"
                  onClick={() => setTableFilter('hyp')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    tableFilter === 'hyp'
                      ? 'bg-[#800020] text-white shadow-xs'
                      : 'bg-[#F4EFE6] text-[#0A3143] hover:bg-[#E2D9CE]'
                  }`}
                >
                  Hyperbolic (แนะนำ)
                </button>
                <button
                  type="button"
                  onClick={() => setTableFilter('pow')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    tableFilter === 'pow'
                      ? 'bg-[#800020] text-white shadow-xs'
                      : 'bg-[#F4EFE6] text-[#0A3143] hover:bg-[#E2D9CE]'
                  }`}
                >
                  Power Law
                </button>
                <button
                  type="button"
                  onClick={() => setTableFilter('all')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    tableFilter === 'all'
                      ? 'bg-[#800020] text-white shadow-xs'
                      : 'bg-[#F4EFE6] text-[#0A3143] hover:bg-[#E2D9CE]'
                  }`}
                >
                  ทั้งหมด
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-[#E2D9CE] scrollbar-none w-full max-w-full">
              <table className="sumtbl m-0 text-xs w-full">
                <thead>
                  <tr>
                    <th><span className="hidden sm:inline">ความลึก </span>z (m)</th>
                    {(tableFilter === 'hyp' || tableFilter === 'all') && (
                      <>
                        <th>k_ini<span className="hidden sm:inline"> (kN/m/mm)</span></th>
                        <th>pu<span className="hidden sm:inline"> (kN/m)</span></th>
                        <th><span className="hidden sm:inline">Hyp </span>R²</th>
                      </>
                    )}
                    {(tableFilter === 'pow' || tableFilter === 'all') && (
                      <>
                        <th><span className="hidden sm:inline">Power </span>A</th>
                        <th><span className="hidden sm:inline">Power </span>n</th>
                        <th><span className="hidden sm:inline">Power </span>R²</th>
                      </>
                    )}
                    <th><span className="hidden sm:inline">สมการ </span>p-y</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(results.pyData)
                    .sort((a, b) => Number(a) - Number(b))
                    .map((zStr) => {
                      const z = Number(zStr);
                      const it = results.pyData[z];
                      if (!it || !it.hyp) return null;
                      return (
                        <tr key={z} className="hover:bg-[#FDFBF7]">
                          <td className="font-bold text-[#0A3143]">{z.toFixed(2)}</td>
                          {(tableFilter === 'hyp' || tableFilter === 'all') && (
                            <>
                              <td className="font-mono text-[#0A3143] font-semibold">{it.hyp.k.toFixed(3)}</td>
                              <td className="font-mono text-[#800020] font-semibold">{it.hyp.pu.toFixed(3)}</td>
                              <td className="font-mono text-emerald-700">{it.hyp.R2.toFixed(4)}</td>
                            </>
                          )}
                          {(tableFilter === 'pow' || tableFilter === 'all') && (
                            <>
                              <td className="font-mono">{it.pow ? it.pow.A.toFixed(3) : '—'}</td>
                              <td className="font-mono">{it.pow ? it.pow.n.toFixed(3) : '—'}</td>
                              <td className="font-mono">{it.pow ? it.pow.R2.toFixed(4) : '—'}</td>
                            </>
                          )}
                          <td className="font-mono text-[11px] text-[#5C6470] whitespace-nowrap">
                            {tableFilter === 'pow' && it.pow ? (
                              `p = ${it.pow.A.toFixed(3)} · y^${it.pow.n.toFixed(3)}`
                            ) : (
                              `p = y / (${it.hyp.a.toFixed(4)} + ${it.hyp.b.toFixed(4)}y)`
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Card 3: 4 Depth Profiles */}
      <div className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-3 min-w-0 max-w-full overflow-hidden">
        <h3 className="font-serif text-base font-bold text-[#0A3143]">
          โปรไฟล์การตอบสนองตามความลึก (Depth Profiles: M, V, p, y)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border border-[#E2D9CE] rounded p-2 bg-[#FDFBF7] min-w-0 max-w-full overflow-hidden">
            <div ref={pMRef} className="w-full h-72 min-w-0 max-w-full"></div>
          </div>
          <div className="border border-[#E2D9CE] rounded p-2 bg-[#FDFBF7] min-w-0 max-w-full overflow-hidden">
            <div ref={pVRef} className="w-full h-72 min-w-0 max-w-full"></div>
          </div>
          <div className="border border-[#E2D9CE] rounded p-2 bg-[#FDFBF7] min-w-0 max-w-full overflow-hidden">
            <div ref={pPRef} className="w-full h-72 min-w-0 max-w-full"></div>
          </div>
          <div className="border border-[#E2D9CE] rounded p-2 bg-[#FDFBF7] min-w-0 max-w-full overflow-hidden">
            <div ref={pYRef} className="w-full h-72 min-w-0 max-w-full"></div>
          </div>
        </div>
      </div>

      {/* Card 4: Summary Table & Export Toolbar */}
      <div id="blk-export" className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm space-y-4 min-w-0 max-w-full overflow-hidden">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base font-bold text-[#0A3143]">
            ตารางสรุปผลลัพธ์ที่ระดับแรงที่เลือก (Analysis Summary)
          </h3>
          {copyMsg && (
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
              {copyMsg}
            </span>
          )}
        </div>

        {/* Results Table */}
        <div className="overflow-x-auto rounded border border-[#E2D9CE] scrollbar-none w-full max-w-full">
          <table className="sumtbl m-0 w-full">
            <thead>
              <tr>
                <th><span className="hidden sm:inline">แรง </span>F (N)</th>
                <th>yₕ (mm)</th>
                <th>R²<span className="hidden sm:inline"> M(z)</span></th>
                <th>M max<span className="hidden sm:inline"> (N·m)</span></th>
                <th><span className="hidden sm:inline">ความลึก </span>z M max</th>
                <th>V(0)<span className="hidden sm:inline"> (N)</span></th>
              </tr>
            </thead>
            <tbody>
              {results?.sel.map((r, idx) => (
                <tr key={idx} className="hover:bg-[#FDFBF7]">
                  <td className="font-bold text-[#0A3143]">{r.F.toFixed(1)}</td>
                  <td className="font-mono">{r.yh.toFixed(3)}</td>
                  <td className="font-mono text-emerald-700">{r.R2?.toFixed(4) ?? '-'}</td>
                  <td className="font-mono text-[#800020] font-semibold">{r.Mz(0.2).toFixed(2)}</td>
                  <td className="font-mono text-[#5C6470]">0.20</td>
                  <td className="font-mono">{r.Vz(0).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Standard Export Toolbar */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2D9CE]/60">
          <button
            type="button"
            onClick={() => results?.pyPts && copyText(toCSV(results.pyPts), 'จุด p-y')}
            className="px-3 py-1.5 rounded bg-[#F4EFE6] hover:bg-[#E2D9CE] text-[#0A3143] font-medium text-xs flex items-center gap-1.5 border border-[#E2D9CE]"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>คัดลอกจุด p-y (CSV)</span>
          </button>
          <button
            type="button"
            onClick={() => results?.prof && copyText(toCSV(results.prof), 'โปรไฟล์')}
            className="px-3 py-1.5 rounded bg-[#F4EFE6] hover:bg-[#E2D9CE] text-[#0A3143] font-medium text-xs flex items-center gap-1.5 border border-[#E2D9CE]"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>คัดลอกโปรไฟล์ (CSV)</span>
          </button>
        </div>

        {/* Prestigious OriginLab & Academic Report Toolbar */}
        <div className="export-toolbar flex flex-wrap items-center justify-between gap-3 bg-[#FDFBF7] p-3.5 rounded border border-[#E2D9CE]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold font-serif text-[#0A3143] flex items-center gap-1.5">
              <Download className="w-4 h-4 text-[#800020]" />
              <span>ส่งออกเฉพาะทาง (OriginLab &amp; Academic Report):</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => results && handleDownload(toOriginPY(results), `origin_py_${results.d}.csv`)}
              className="btn-origin text-xs font-semibold py-2 px-3.5"
            >
              📊 Export P-Y to OriginLab (CSV)
            </button>
            <button
              type="button"
              onClick={() => results && handleDownload(toOriginProf(results), `origin_profiles_${results.d}.csv`)}
              className="btn-origin text-xs font-semibold py-2 px-3.5"
            >
              📈 Export Profiles to OriginLab (CSV)
            </button>
            <button
              type="button"
              onClick={() => results && handleDownload(toOriginParams(results), `origin_py_parameters_${results.d}.csv`)}
              className="btn-origin text-xs font-semibold py-2 px-3.5"
            >
              📋 Export Soil Parameters to OriginLab (CSV)
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="btn-report text-xs font-bold py-2 px-3.5"
            >
              📑 รายงานการคำนวณอย่างละเอียด (Calculation Report)
            </button>
          </div>
        </div>
      </div>

      {/* Details: Calculation Method */}
      <details
        open={methodOpen}
        onToggle={(e) => setMethodOpen((e.target as HTMLDetailsElement).open)}
        className="bg-white border border-[#E2D9CE] rounded-md p-4 sm:p-5 shadow-sm text-xs leading-relaxed space-y-3"
      >
        <summary className="font-serif font-bold text-[#0A3143] cursor-pointer flex items-center justify-between">
          <span>วิธีการคำนวณและทฤษฎีทางวิศวกรรม (Engineering Formulations)</span>
          {methodOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </summary>
        <ol className="list-decimal pl-5 space-y-2 text-[#5C6470] pt-2 border-t border-[#E2D9CE]/60">
          <li>
            <b>โมเมนต์ที่แต่ละ gauge:</b> <code className="font-mono text-[#800020]">M = CF × ε</code> (ε เป็น µε, CF ตามทิศที่เลือก)
          </li>
          <li>
            <b>Fit โปรไฟล์โมเมนต์ M(z):</b> ตามวิธีที่เลือก (Polynomial least squares หรือ B-spline) ภายใต้เงื่อนไขขอบเขต <code className="font-mono">M(0) = −F·e</code>, <code className="font-mono">V(0) = F</code>, และ <code className="font-mono">p(0) = 0</code>
          </li>
          <li>
            <b>แรงเฉือนและแรงต้านดิน:</b> อนุพันธ์อันดับหนึ่ง <code className="font-mono">V(z) = dM/dz</code> และอนุพันธ์อันดับสอง <code className="font-mono">p(z) = d²M/dz²</code>
          </li>
          <li>
            <b>การเคลื่อนตัวของเสาเข็ม:</b> อินทิเกรตสองชั้น <code className="font-mono">EI · y″(z) = M(z)</code> โดยใช้เงื่อนไข <code className="font-mono">y(hL) = yh</code> และจุดหมุน <code className="font-mono">y(z₀) = 0</code>
          </li>
          <li>
            <b>P-Y curve:</b> ที่แต่ละความลึก z ดึงคู่ลำดับ (y, p) จากทุกระดับแรงมาสร้างเส้นโค้ง และ Fit ด้วยโมเดลไฮเพอร์โบลิก
          </li>
        </ol>
      </details>
    </div>
  );
};
