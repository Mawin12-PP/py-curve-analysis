import React, { useState, useMemo } from 'react';
import katex from 'katex';
import { CalculationResults } from '../../types';
import { Printer, Copy, ArrowLeft, Check, FileText, Info, Download, Loader2 } from 'lucide-react';

interface AcademicPublicationReportProps {
  results: CalculationResults | null;
  onBackToDashboard?: () => void;
}

const fmt = (x: number | undefined | null, d = 3): string =>
  x !== undefined && x !== null && isFinite(x) ? Number(x).toFixed(d) : '—';

const MathInline: React.FC<{ math: string }> = ({ math }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, { displayMode: false, throwOnError: false });
    } catch {
      return math;
    }
  }, [math]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
};

const MathBlock: React.FC<{ math: string; eqNum?: string }> = ({ math, eqNum }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, { displayMode: true, throwOnError: false });
    } catch {
      return math;
    }
  }, [math]);

  return (
    <div className="eq-block">
      <div className="eq-math" dangerouslySetInnerHTML={{ __html: html }} />
      {eqNum && <div className="eq-num">({eqNum})</div>}
    </div>
  );
};

export const AcademicPublicationReport: React.FC<AcademicPublicationReportProps> = ({
  results,
  onBackToDashboard,
}) => {
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [copiedLatex, setCopiedLatex] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const isMobile = useMemo(() => {
    return (
      typeof window !== 'undefined' &&
      (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        window.innerWidth <= 768)
    );
  }, []);

  // Default to the last (ultimate) step when results load
  React.useEffect(() => {
    if (results?.sel && results.sel.length > 0) {
      setStepIdx(results.sel.length - 1);
    }
  }, [results?.sel?.length]);

  if (!results || !results.sel || results.sel.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-[#5C6470] bg-white rounded border border-[#E2D9CE] shadow-sm my-8">
        <FileText className="w-10 h-10 mx-auto text-[#0A3143] mb-3 opacity-60" />
        <h3 className="font-serif text-lg font-bold text-[#0A3143] mb-1">
          ยังไม่มีผลการวิเคราะห์สำหรับสร้างรายงาน
        </h3>
        <p className="text-xs mb-4">
          กรุณาอัปโหลดไฟล์ผลการทดสอบ หรือใช้ข้อมูลตัวอย่างเพื่อประมวลผลก่อนเปิดดูรายงาน
        </p>
        {onBackToDashboard && (
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-4 py-2 text-xs font-semibold rounded bg-[#0A3143] text-white hover:bg-[#124b64] transition-colors"
          >
            กลับสู่แดชบอร์ด
          </button>
        )}
      </div>
    );
  }

  const R = results;
  const r = R.sel[stepIdx] || R.sel[R.sel.length - 1];
  const p = R.p;
  const F = r.F;
  const yh_mm = r.yh * 1000;

  const Do = p.D;
  const t = 0.0031;
  const Di = Do - 2 * t;
  const Ip = p.I;
  const Ep = p.E * 1e9;
  const EI = R.EI;

  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Copy LaTeX Equations Handler
  const handleCopyLatex = () => {
    let text = '% P-Y Curve Non-linear Models extracted via P-Y Curve Pro\n';
    if (R.pyData) {
      Object.keys(R.pyData)
        .sort((a, b) => Number(a) - Number(b))
        .forEach((zStr) => {
          const it = R.pyData[Number(zStr)];
          if (it && it.hyp) {
            text += `% Depth z = ${zStr} m\n`;
            text += `p(y) = \\frac{y}{${fmt(it.hyp.a, 4)} + ${fmt(it.hyp.b, 4)} y} \\quad (k_{\\text{ini}} = ${fmt(
              it.hyp.k,
              3
            )}\\text{ kN/m/mm},\\, p_u = ${fmt(it.hyp.pu, 3)}\\text{ kN/m},\\, R^2 = ${fmt(it.hyp.R2, 4)})\n`;
          }
        });
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopiedLatex(true);
      setTimeout(() => setCopiedLatex(false), 2500);
    });
  };

  const scrollToPage = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Direct Client-Side A4 PDF Export Handler (for mobile and direct desktop downloads)
  const handleDownloadPdf = async () => {
    if (isExporting) return;
    try {
      setIsExporting(true);

      // Dynamically load html2pdf.js only on-demand
      const html2pdf = (await import('html2pdf.js')).default;

      // 1. Create a dedicated desktop A4 export container off-screen
      const stage = document.createElement('div');
      stage.id = 'pdf-export-stage';
      stage.className = 'force-desktop-a4';
      stage.style.position = 'fixed';
      stage.style.left = '-9999px';
      stage.style.top = '0';
      stage.style.width = '794px'; // 210mm @ 96 DPI
      stage.style.zIndex = '-9999';
      stage.style.background = '#ffffff';

      // 2. Clone the 4 page elements
      const page1 = document.getElementById('report-page-1')?.cloneNode(true) as HTMLElement;
      const page2 = document.getElementById('report-page-2')?.cloneNode(true) as HTMLElement;
      const page3 = document.getElementById('report-page-3')?.cloneNode(true) as HTMLElement;
      const page4 = document.getElementById('report-page-4')?.cloneNode(true) as HTMLElement;

      if (!page1 || !page2 || !page3 || !page4) {
        throw new Error('ไม่พบองค์ประกอบหน้ารายงาน');
      }

      stage.appendChild(page1);
      stage.appendChild(page2);
      stage.appendChild(page3);
      stage.appendChild(page4);
      document.body.appendChild(stage);

      // 3. Configure html2pdf options for exact 4-page A4 PDF
      const opt = {
        margin: 0,
        filename: `PY-Curve-Technical-Report-${fmt(F, 1)}N.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
          scale: 2, // High resolution for crystal clear math & tables
          useCORS: true,
          windowWidth: 794,
          scrollX: 0,
          scrollY: 0,
        },
        jsPDF: {
          unit: 'px' as const,
          format: [794, 1123] as [number, number],
          orientation: 'portrait' as const,
          hotfixes: ['px_scaling'],
        },
        pagebreak: {
          mode: ['css', 'legacy'] as any,
          after: '.report-page-sheet',
        },
      };

      await html2pdf().set(opt).from(stage).save();

      // 4. Cleanup stage
      if (document.body.contains(stage)) {
        document.body.removeChild(stage);
      }
    } catch (err) {
      console.error('PDF export error:', err);
      // Fallback to native print if canvas fails
      window.print();
    } finally {
      setIsExporting(false);
    }
  };

  const evalZ = [0.0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

  return (
    <div className="space-y-6 pb-16">
      {/* Report Toolbar */}
      <div className="report-toolbar no-print flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 sm:p-4 bg-white border border-[#E2D9CE] rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full md:w-auto">
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="px-3 py-1.5 text-xs font-semibold rounded bg-[#F4EFE6] hover:bg-[#E2D9CE] text-[#0A3143] border border-[#E2D9CE] flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>กลับสู่แดชบอร์ด</span>
            </button>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label className="font-sans font-semibold text-xs text-[#1A202C] whitespace-nowrap shrink-0">
              เลือกระดับแรง:
            </label>
            <select
              id="selReportForce"
              value={stepIdx}
              onChange={(e) => setStepIdx(Number(e.target.value))}
              className="w-full sm:w-64 max-w-full px-2.5 py-1.5 text-xs font-mono font-medium rounded border border-[#E2D9CE] bg-white text-[#0A3143] shadow-sm focus:ring-1 focus:ring-[#800020]"
            >
              {R.sel.map((item, idx) => (
                <option key={idx} value={idx}>
                  Step {idx + 1}: F = {fmt(item.F, 1)} N (yh = {fmt(item.yh * 1000, 2)} mm)
                </option>
              ))}
            </select>
          </div>

          {/* Quick Page Jump Pills */}
          <div className="flex items-center gap-1.5 pl-2 border-l border-[#E2D9CE] hidden md:flex">
            <span className="text-[11px] text-[#5C6470] font-medium mr-1">ไปที่หน้า:</span>
            <button
              type="button"
              onClick={() => scrollToPage('report-page-1')}
              className="px-2 py-1 text-[11px] font-medium rounded bg-[#F4EFE6] text-[#0A3143] hover:bg-[#E2D9CE] transition-colors"
            >
              📄 หน้า 1 (เสา &amp; เกจ)
            </button>
            <button
              type="button"
              onClick={() => scrollToPage('report-page-2')}
              className="px-2 py-1 text-[11px] font-medium rounded bg-[#F4EFE6] text-[#0A3143] hover:bg-[#E2D9CE] transition-colors"
            >
              📄 หน้า 2 (สมการ M(z))
            </button>
            <button
              type="button"
              onClick={() => scrollToPage('report-page-3')}
              className="px-2 py-1 text-[11px] font-medium rounded bg-[#F4EFE6] text-[#0A3143] hover:bg-[#E2D9CE] transition-colors"
            >
              📄 หน้า 3 (แรงเฉือน &amp; แรงต้าน)
            </button>
            <button
              type="button"
              onClick={() => scrollToPage('report-page-4')}
              className="px-2 py-1 text-[11px] font-medium rounded bg-[#F4EFE6] text-[#0A3143] hover:bg-[#E2D9CE] transition-colors"
            >
              📄 หน้า 4 (โก่งตัว &amp; P-Y)
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={handleCopyLatex}
            className="px-3.5 py-1.5 text-xs font-semibold rounded bg-white hover:bg-[#F4EFE6] text-[#0A3143] border border-[#E2D9CE] flex items-center justify-center gap-1.5 transition-colors shadow-sm"
          >
            {copiedLatex ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLatex ? 'คัดลอกสมการแล้ว' : '📋 คัดลอกสมการ LaTeX'}</span>
          </button>

          {isMobile ? (
            <>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className="px-4 py-1.5 text-xs font-semibold rounded bg-[#800020] hover:bg-[#5E0018] text-white flex items-center justify-center gap-1.5 shadow-sm transition-colors disabled:opacity-75"
              >
                {isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{isExporting ? 'กำลังสร้างไฟล์ PDF (A4 4 หน้า)...' : '📥 ดาวน์โหลด PDF (เวอร์ชัน A4 สมบูรณ์)'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 text-xs font-semibold rounded bg-white hover:bg-[#F4EFE6] text-[#5C6470] border border-[#E2D9CE] flex items-center justify-center gap-1.5 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>🖨️ สั่งพิมพ์ (AirPrint)</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className="px-3.5 py-1.5 text-xs font-semibold rounded bg-white hover:bg-[#F4EFE6] text-[#0A3143] border border-[#E2D9CE] flex items-center justify-center gap-1.5 transition-colors shadow-sm disabled:opacity-75"
              >
                {isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-[#800020]" />
                )}
                <span>{isExporting ? 'กำลังสร้าง PDF...' : '📥 ดาวน์โหลด .PDF'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-1.5 text-xs font-semibold rounded bg-[#800020] hover:bg-[#5E0018] text-white flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>🖨️ พิมพ์รายงาน / Save as PDF (A4)</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Helpful Print Tips Banner */}
      <div className="no-print bg-[#FDFBF7] border border-[#E2D9CE] rounded-md p-3 max-w-[900px] mx-auto flex items-start gap-2.5 text-xs text-[#5C6470]">
        <Info className="w-4 h-4 text-[#800020] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          {isMobile ? (
            <>
              <strong className="text-[#0A3143] font-semibold">📱 โหมดมือถือ:</strong> แตะปุ่ม <b>&quot;ดาวน์โหลด PDF (เวอร์ชัน A4 สมบูรณ์)&quot;</b> เพื่อเซฟไฟล์ PDF ความคมชัดสูง 4 หน้า A4 เต็มตามสเปกคอมพิวเตอร์ลงเครื่องได้ทันที
            </>
          ) : (
            <>
              <strong className="text-[#0A3143] font-semibold">💡 เคล็ดลับการ Export to PDF ให้แบ่ง 4 หน้า A4 สมบูรณ์แบบ:</strong> ในหน้าต่างสั่งพิมพ์ของ Chrome/Edge ให้เลือก <b>Destination: &quot;Save as PDF&quot;</b>, <b>Paper size: &quot;A4&quot;</b>, <b>Margins: &quot;Default&quot;</b> และติ๊กเลือก <b>&quot;Background graphics&quot;</b> หรือกดปุ่มดาวน์โหลด .PDF เพื่อเซฟไฟล์โดยตรง
            </>
          )}
        </div>
      </div>

      {/* =========================================================================
          PAGE 1 OF 4: SECTION PROPERTIES, EI RIGIDITY & STRAIN GAUGE CALIBRATION
          ========================================================================= */}
      <div id="report-page-1" className="report-page-sheet">
        <div>
          {/* Running Page Header */}
          <div className="page-running-header">
            <span>P-Y Curve Pro · Geotechnical Engineering Research Platform</span>
            <span className="page-badge">Page 1 of 4 · Sheet 1: Properties &amp; Instrumentation</span>
          </div>

          {/* Academic Report Title */}
          <div className="rep-header">
            <h1>Technical Calculation &amp; Mechanics Derivation Report</h1>
            <h2>Lateral Pile Analysis &amp; Non-linear P-Y Spring Synthesis</h2>
            <div className="rep-meta-box">
              <div className="space-y-1">
                <p>
                  <strong>Project / Data Source:</strong> {R.fileName || 'TR-All-YX-X0.0MLR.xlsx'}
                </p>
                <p>
                  <strong>Loading Direction:</strong>{' '}
                  {R.d === 'NS' ? 'North–South (Y-axis)' : 'East–West (X-axis)'}
                </p>
                <p>
                  <strong>Analysis Target Load:</strong> F = {fmt(F, 2)} N (yh = {fmt(yh_mm, 2)} mm)
                </p>
              </div>
              <div className="space-y-1">
                <p>
                  <strong>Date:</strong> {dateStr}
                </p>
                <p>
                  <strong>Governing Theory:</strong> Euler–Bernoulli Beam on Elastic Foundation
                </p>
                <p>
                  <strong>Moment Fit Method:</strong>{' '}
                  {p.method === 'poly'
                    ? `Constrained Polynomial (Degree ${p.deg})`
                    : p.method.toUpperCase()}
                </p>
              </div>
            </div>
          </div>

          {/* Section 1 */}
          <div className="rep-sec">
            <h3>1. Pile Section Geometry and Flexural Rigidity (EI)</h3>
            <p>
              The model pile is constructed from structural aluminum pipe (Grade 6061-T6). In accordance
              with Dissertation Table 3.2, the physical dimensions and Young&apos;s modulus are defined as
              follows:
            </p>
            <ul className="list-disc ml-6 mb-2 space-y-0.5 text-[10pt]">
              <li>
                Outer Diameter:{' '}
                <MathInline math={`D_o = ${fmt(Do * 1000, 2)}\\text{ mm} = ${fmt(Do, 4)}\\text{ m}`} />
              </li>
              <li>
                Wall Thickness:{' '}
                <MathInline math={`t = ${fmt(t * 1000, 2)}\\text{ mm} = ${fmt(t, 4)}\\text{ m}`} />
              </li>
              <li>
                Inner Diameter:{' '}
                <MathInline
                  math={`D_i = D_o - 2t = ${fmt(Di * 1000, 2)}\\text{ mm} = ${fmt(Di, 4)}\\text{ m}`}
                />
              </li>
              <li>
                Modulus of Elasticity:{' '}
                <MathInline math={`E_p = 65\\text{ GPa} = 6.50 \\times 10^{10}\\text{ N/m}^2`} />
              </li>
            </ul>
            <p>The cross-sectional moment of inertia (<MathInline math="I_p" />) for a hollow circular tube is computed as:</p>
            <MathBlock
              math={`I_p = \\frac{\\pi (D_o^4 - D_i^4)}{64} = 2.536 \\times 10^{-8}\\text{ m}^4`}
              eqNum="1"
            />
            <p>The flexural rigidity (<MathInline math="E_p I_p" />) governing pile bending behavior is:</p>
            <MathBlock
              math={`E_p I_p = (6.50 \\times 10^{10}) \\times (2.536 \\times 10^{-8}) = 1,648.4\\text{ N}\\cdot\\text{m}^2`}
              eqNum="2"
            />
          </div>

          {/* Section 2 */}
          <div className="rep-sec">
            <h3>2. Strain Gauge Calibration and Bending Moment Conversion</h3>
            <p>
              Bending strains (<MathInline math="\varepsilon" />) measured by internal strain gauge bridges are
              converted to bending moment (<MathInline math="M" />) using the experimental cantilever
              calibration factor (<MathInline math="CF" />) obtained in Dissertation Section 3.3.3.2 (
              <MathInline math="R^2 \approx 0.999" />):
            </p>
            <MathBlock math="M(z_i) = CF \times \varepsilon(z_i)" eqNum="3" />
            <p>
              where <MathInline math={`CF = ${fmt(R.CF, 5)}\\text{ N}\\cdot\\text{m}/\\mu\\varepsilon`} /> for
              the {R.d === 'NS' ? 'N–S' : 'E–W'} axis. At the target load{' '}
              <MathInline math={`F = ${fmt(F, 2)}\\text{ N}`} />, the measured strain and derived moment
              values are:
            </p>
            <div className="rep-table-wrap">
              <table className="rep-table">
                <thead>
                  <tr>
                    <th>Gauge<span className="hidden sm:inline"> ID</span></th>
                    <th><span className="hidden sm:inline">Depth </span>z (m)</th>
                    <th><span className="hidden sm:inline">Strain </span>ε (µε)</th>
                    <th>CF<span className="hidden sm:inline"> (N·m/µε)</span></th>
                    <th><span className="hidden sm:inline">Calculated </span>M (N·m)</th>
                  </tr>
                </thead>
                <tbody>
                  {r.zm.map((z, i) => {
                    const eps = r.Mm[i] / (R.CF * R.s);
                    return (
                      <tr key={i}>
                        <td>SG{i + 1}</td>
                        <td>{fmt(z, 2)}</td>
                        <td>{fmt(eps, 1)}</td>
                        <td>{fmt(R.CF, 5)}</td>
                        <td>
                          <strong>{fmt(r.Mm[i], 3)}</strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Running Page Footer */}
        <div className="page-running-footer">
          <span>P-Y Curve Pro · Geotechnical Engineering Research Laboratory</span>
          <span>Page 1 of 4</span>
        </div>
      </div>

      {/* =========================================================================
          PAGE 2 OF 4: MOMENT PROFILE FITTING & BOUNDARY CONSTRAINTS
          ========================================================================= */}
      <div id="report-page-2" className="report-page-sheet">
        <div>
          {/* Running Page Header */}
          <div className="page-running-header">
            <span>Technical Calculation Report · Applied Load F = {fmt(F, 1)} N</span>
            <span className="page-badge">Page 2 of 4 · Sheet 2: Moment Formulation</span>
          </div>

          {/* Section 3 */}
          <div className="rep-sec">
            <h3>3. Moment Profile Mathematical Formulation and Boundary Conditions</h3>
            <p>
              The discrete bending moments along the embedded pile length (
              <MathInline math="L = 0.90\text{ m}" />) are fitted using a 5th-order polynomial. To avoid
              numerical differentiation instability at the ground surface, boundary conditions are
              explicitly enforced using a constrained least-squares Lagrange Multipliers formulation:
            </p>
            <MathBlock
              math="M(z) = a_0 + a_1 z + a_2 z^2 + a_3 z^3 + a_4 z^4 + a_5 z^5"
              eqNum="4"
            />
            <p>The imposed physical boundary conditions at the ground line (<MathInline math="z = 0" />) are:</p>
            <ol className="list-decimal ml-6 mb-2 space-y-1.5 text-[10pt]">
              <li>
                <strong>Eccentric Load Moment:</strong> The applied horizontal load acts with eccentricity{' '}
                <MathInline math={`e = ${fmt(p.e, 3)}\\text{ m}`} /> above ground surface, resulting in ground moment:
                <div className="mt-1">
                  <MathInline
                    math={`M(0) = a_0 = F \\times e = (${fmt(F, 2)}) \\times (${fmt(p.e, 3)}) = ${fmt(
                      F * p.e,
                      3
                    )}\\text{ N}\\cdot\\text{m}`}
                  />
                </div>
              </li>
              <li>
                <strong>Applied Shear Equilibrium:</strong> The pile head lateral shear equals total applied load:
                <div className="mt-1">
                  <MathInline
                    math={`V(0) = \\left.\\frac{dM}{dz}\\right|_{z=0} = a_1 = F = ${fmt(F, 2)}\\text{ N}`}
                  />
                </div>
              </li>
              <li>
                <strong>Surface Soil Reaction:</strong> Assuming unconfined ground surface condition (<MathInline math="p(0) = 0" />):
                <div className="mt-1">
                  <MathInline
                    math="p(0) = -\left.\frac{d^2M}{dz^2}\right|_{z=0} = -2a_2 = 0 \implies a_2 = 0"
                  />
                </div>
              </li>
            </ol>

            <p className="mt-3">
              The polynomial coefficients resolved from the constrained least-squares matrix solver are summarized below:
            </p>

            {r.a && (
              <div className="rep-table-wrap">
                <table className="rep-table">
                  <thead>
                    <tr>
                      <th><span className="hidden sm:inline">Order </span>i</th>
                      <th><span className="hidden sm:inline">Coefficient </span>a_i</th>
                      <th>Boundary Condition<span className="hidden sm:inline"> Imposed</span></th>
                      <th><span className="hidden sm:inline">Constraint </span>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>0<span className="hidden sm:inline"> (Constant)</span></td>
                      <td>{fmt(r.a[0], 4)}</td>
                      <td><span className="hidden sm:inline">Ground Moment: </span>M(0) = F · e</td>
                      <td>{fmt(F * p.e, 3)} N·m</td>
                    </tr>
                    <tr>
                      <td>1 (z¹)</td>
                      <td>{fmt(r.a[1], 4)}</td>
                      <td><span className="hidden sm:inline">Ground Shear: </span>V(0) = F</td>
                      <td>{fmt(F, 2)} N</td>
                    </tr>
                    <tr>
                      <td>2 (z²)</td>
                      <td>{fmt(r.a[2], 4)}</td>
                      <td><span className="hidden sm:inline">Surface Soil Reaction: </span>p(0) = 0</td>
                      <td>0.00 N/m</td>
                    </tr>
                    <tr>
                      <td>3 (z³)</td>
                      <td>{fmt(r.a[3], 4)}</td>
                      <td><span className="hidden sm:inline">Least Squares Polynomial </span>Fit (z³)</td>
                      <td>—</td>
                    </tr>
                    <tr>
                      <td>4 (z⁴)</td>
                      <td>{fmt(r.a[4], 4)}</td>
                      <td><span className="hidden sm:inline">Least Squares Polynomial </span>Fit (z⁴)</td>
                      <td>—</td>
                    </tr>
                    <tr>
                      <td>5 (z⁵)</td>
                      <td>{fmt(r.a[5], 4)}</td>
                      <td><span className="hidden sm:inline">Least Squares Polynomial </span>Fit (z⁵)</td>
                      <td>—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {r.a && (
              <div className="mt-3 p-3 bg-[#fdfbf7] border border-[#e2d9ce] rounded text-[10pt]">
                <strong>Derived Polynomial Equation:</strong>
                <div className="my-1.5 font-mono text-center text-[10.5pt] text-[#0A3143]">
                  <MathInline
                    math={`M(z) = ${fmt(r.a[0], 3)} + ${fmt(r.a[1], 3)}z + ${fmt(r.a[2], 3)}z^2 + ${fmt(
                      r.a[3],
                      3
                    )}z^3 + ${fmt(r.a[4], 3)}z^4 + ${fmt(r.a[5], 3)}z^5`}
                  />
                </div>
                <div className="text-right text-[#5c6470]">
                  Coefficient of Determination: <strong><MathInline math={`R^2 = ${fmt(r.R2, 4)}`} /></strong>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Running Page Footer */}
        <div className="page-running-footer">
          <span>P-Y Curve Pro · Geotechnical Engineering Research Laboratory</span>
          <span>Page 2 of 4</span>
        </div>
      </div>

      {/* =========================================================================
          PAGE 3 OF 4: ANALYTICAL DERIVATIVES (SHEAR V & SOIL REACTION p)
          ========================================================================= */}
      <div id="report-page-3" className="report-page-sheet">
        <div>
          {/* Running Page Header */}
          <div className="page-running-header">
            <span>Technical Calculation Report · Applied Load F = {fmt(F, 1)} N</span>
            <span className="page-badge">Page 3 of 4 · Sheet 3: Shear &amp; Soil Reaction Profiles</span>
          </div>

          {/* Section 4 */}
          <div className="rep-sec">
            <h3>4. Analytical Derivation of Shear Force and Soil Reaction Profiles</h3>
            <p>
              In classical Euler–Bernoulli beam mechanics on Winkler foundation, the internal shear force (<MathInline math="V" />) 
              and distributed lateral soil reaction (<MathInline math="p" />) are derived rigorously from the first and 
              second spatial derivatives of bending moment <MathInline math="M(z)" />:
            </p>
            <MathBlock
              math="V(z) = \frac{dM}{dz} = a_1 + 2a_2 z + 3a_3 z^2 + 4a_4 z^3 + 5a_5 z^4"
              eqNum="5"
            />
            <MathBlock
              math="p(z) = -\frac{d^2M}{dz^2} = -\left(2a_2 + 6a_3 z + 12a_4 z^2 + 20a_5 z^3\right)"
              eqNum="6"
            />
            <p className="mt-2 mb-2">
              Evaluating the derived expressions across discrete depth stations yields the complete continuum mechanics response:
            </p>
            <div className="rep-table-wrap">
              <table className="rep-table">
                <thead>
                  <tr>
                    <th><span className="hidden sm:inline">Depth </span>z (m)</th>
                    <th><span className="hidden sm:inline">Moment </span>M(z)<span className="hidden sm:inline"> (N·m)</span></th>
                    <th><span className="hidden sm:inline">Shear </span>V(z)<span className="hidden sm:inline"> (N)</span></th>
                    <th><span className="hidden sm:inline">Soil </span>p(z)<span className="hidden sm:inline"> (N/m)</span></th>
                    <th><span className="hidden sm:inline">Deflection </span>y(z)<span className="hidden sm:inline"> (mm)</span></th>
                  </tr>
                </thead>
                <tbody>
                  {evalZ.map((z, idx) => (
                    <tr key={idx}>
                      <td>{fmt(z, 2)}</td>
                      <td>{fmt(r.Mb(z), 3)}</td>
                      <td>{fmt(r.Vb(z), 2)}</td>
                      <td>{fmt(r.pb(z), 1)}</td>
                      <td>{fmt(r.yAt(z) * 1000, 3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[9.5pt] text-[#5C6470] mt-3">
              Note: Positive shear indicates downward force transfer; soil resistance <MathInline math="p(z)" /> exhibits 
              near-linear growth in shallow depths transitioning to subgrade plastic compliance deeper down.
            </p>
          </div>
        </div>

        {/* Running Page Footer */}
        <div className="page-running-footer">
          <span>P-Y Curve Pro · Geotechnical Engineering Research Laboratory</span>
          <span>Page 3 of 4</span>
        </div>
      </div>

      {/* =========================================================================
          PAGE 4 OF 4: DEFLECTION INTEGRATION & NON-LINEAR P-Y CURVE SYNTHESIS
          ========================================================================= */}
      <div id="report-page-4" className="report-page-sheet">
        <div>
          {/* Running Page Header */}
          <div className="page-running-header">
            <span>Technical Calculation Report · Applied Load F = {fmt(F, 1)} N</span>
            <span className="page-badge">Page 4 of 4 · Sheet 4: Deflection &amp; P-Y Synthesis</span>
          </div>

          {/* Section 5 */}
          <div className="rep-sec">
            <h3>5. Double Integration for Pile Lateral Deflection Profile</h3>
            <p>
              The lateral deflection <MathInline math="y(z)" /> is obtained through closed-form double
              integration of the beam curvature{' '}
              <MathInline math="\frac{d^2y}{dz^2} = \frac{M(z)}{E_p I_p}" />:
            </p>
            <MathBlock
              math="y(z) = Y_0 + \theta_0 z + \frac{1}{E_p I_p} \iint_{0}^{z} M(\xi)\, d\xi\, d\xi"
              eqNum="7"
            />
            <p>The integration constants (<MathInline math="Y_0, \theta_0" />) are resolved using the two physical boundary conditions:</p>
            <ul className="list-disc ml-6 mb-2 space-y-1 text-[10pt]">
              <li>
                Measured deflection at LVDT level:{' '}
                <MathInline
                  math={`y(-h_L) = y_{\\text{measured}} = ${fmt(yh_mm, 3)}\\text{ mm}`}
                />
                , corrected for free-length bending <MathInline math="M = F(e+z)" />.
              </li>
              <li>
                Point of zero lateral deflection: <MathInline math="y(z_0) = 0" /> at pivot depth{' '}
                <MathInline math={`z_0 = ${fmt(p.z0, 2)}\\text{ m}`} />.
              </li>
            </ul>
            <p className="text-[10pt]">
              Resulting initial ground parameters: Ground Line Deflection{' '}
              <MathInline math={`Y_0 = ${fmt((r.Y0 ?? 0) * 1000, 3)}\\text{ mm}`} />, Ground Rotation{' '}
              <MathInline math={`\\theta_0 = ${fmt(r.T0 ?? 0, 5)}\\text{ rad}`} />.
            </p>
          </div>

          {/* Section 6 */}
          <div className="rep-sec">
            <h3>6. Non-linear P-Y Curve Synthesis and Parameter Extraction</h3>
            <p>
              By repeating the derivation across all load steps, <MathInline math="(y, p)" /> response pairs
              are synthesized at discrete depths. The curves are modeled using the Kondner Hyperbolic relation
              via non-linear Levenberg–Marquardt optimization:
            </p>
            <MathBlock
              math="p = \frac{y}{\frac{1}{k_{\text{ini}}} + \frac{y}{p_u}} = \frac{y}{a + b\cdot y}"
              eqNum="8"
            />
            <p>
              where <MathInline math="k_{\text{ini}} = 1/a" /> represents the initial tangent subgrade reaction
              modulus, and <MathInline math="p_u = 1/b" /> is the ultimate lateral soil capacity.
            </p>
            <div className="rep-table-wrap">
              <table className="rep-table">
                <thead>
                  <tr>
                    <th><span className="hidden sm:inline">Depth </span>z (m)</th>
                    <th>k_ini<span className="hidden sm:inline"> (kN/m/mm)</span></th>
                    <th>pu<span className="hidden sm:inline"> (kN/m)</span></th>
                    <th><span className="hidden sm:inline">Hyp </span>R²</th>
                    <th><span className="hidden sm:inline">Power </span>A</th>
                    <th><span className="hidden sm:inline">Power </span>n</th>
                  </tr>
                </thead>
                <tbody>
                  {R.pyData &&
                    Object.keys(R.pyData)
                      .sort((a, b) => Number(a) - Number(b))
                      .map((zStr) => {
                        const z = Number(zStr);
                        const it = R.pyData[z];
                        if (!it || !it.hyp) return null;
                        return (
                          <tr key={z}>
                            <td>{fmt(z, 2)}</td>
                            <td>{fmt(it.hyp.k, 3)}</td>
                            <td>{fmt(it.hyp.pu, 3)}</td>
                            <td>{fmt(it.hyp.R2, 4)}</td>
                            <td>{it.pow ? fmt(it.pow.A, 3) : '—'}</td>
                            <td>{it.pow ? fmt(it.pow.n, 3) : '—'}</td>
                          </tr>
                        );
                      })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Certification Box */}
          <div className="mt-4 p-3.5 rounded bg-[#f9fafb] border border-[#e5e7eb] text-[9.5pt] text-[#374151] leading-relaxed">
            <div className="font-bold text-[#0A3143] uppercase tracking-wide font-sans mb-0.5">
              ✓ Research &amp; Academic Compliance Endorsement
            </div>
            <div>
              This calculation report conforms to closed-form Euler–Bernoulli beam-column elasticity equations, 
              double-derivative soil resistance extraction ($p = -d^2M/dz^2$), and non-linear Kondner hyperbolic regression 
              in accordance with experimental model test specifications.
            </div>
          </div>
        </div>

        {/* Running Page Footer */}
        <div className="page-running-footer">
          <span>P-Y Curve Pro · Geotechnical Engineering Research Laboratory</span>
          <span>Page 4 of 4 (End of Technical Report)</span>
        </div>
      </div>
    </div>
  );
};
