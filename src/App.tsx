import React, { useState, useEffect, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { Direction, AnalysisParams, CalculationResults, DirectionMap, SheetData, TooltipItem, PyDataItem } from './types';
import { sampleCSVData } from './data/sampleData';
import { tooltipDefinitions } from './data/figuresData';
import {
  parseSheet,
  defaultMap,
  fitM,
  deflection,
  fitHyp,
  fitPow,
  num
} from './utils/calcEngine';
import { Header } from './components/layout/Header';
import { Section0Variables } from './components/sections/Section0Variables';
import { Section1FileInput } from './components/sections/Section1FileInput';
import { Section2DirectionColumns } from './components/sections/Section2DirectionColumns';
import { Section3CalibrationPile } from './components/sections/Section3CalibrationPile';
import { Section4To7Settings } from './components/sections/Section4To7Settings';
import { PlotCards } from './components/sections/PlotCards';
import { TooltipBox } from './components/ui/TooltipBox';
import { ModalCalculationReport } from './components/ui/ModalCalculationReport';
import { AcademicPublicationReport } from './components/ui/AcademicPublicationReport';

export const App: React.FC = () => {
  // Navigation & View State (supports ?tab=report direct link)
  const [activeTab, setActiveTab] = useState<'cockpit' | 'report'>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      if (p.get('tab') === 'report') return 'report';
    }
    return 'cockpit';
  });

  // 1. Data States
  const [fileName, setFileName] = useState<string>('TR-All-YX-X0.0MLR.xlsx');
  const [sheetName, setSheetName] = useState<string>('TS-ALL');
  const [sheetNames, setSheetNames] = useState<string[]>(['TS-ALL']);
  const [sheetData, setSheetData] = useState<SheetData | null>(null);

  // 2. Mapping States
  const [dir, setDir] = useState<Direction>('NS');
  const [maps, setMaps] = useState<{ NS: DirectionMap | null; EW: DirectionMap | null }>({
    NS: null,
    EW: null,
  });

  // 3. Parameters State
  const [params, setParams] = useState<AnalysisParams>({
    cfNS: 0.07353,
    cfEW: 0.07196,
    E: 65,
    I: 2.536e-8,
    D: 0.0305,
    L: 0.9,
    e: 0.035,
    hL: 0.035,
    z0: 0.9,
    deg: 5,
    nsteps: 30,
    method: 'poly',
    bcM: true,
    bcV: true,
    bcTip: false,
    forcesStr: '110, 220, 330, 440',
    pyzStr: '0.05, 0.10, 0.20, 0.30, 0.40, 0.50',
  });

  // 4. Results State
  const [results, setResults] = useState<CalculationResults | null>(null);

  // 5. UI States
  const [activeTooltip, setActiveTooltip] = useState<{ item: TooltipItem; pos: { x: number; y: number } } | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState<boolean>(false);

  // Load CSV rows helper
  const loadRowsData = useCallback((rows: any[][], name: string, defaultSheet: string) => {
    const parsed = parseSheet(rows);
    setSheetData(parsed);
    setFileName(name);
    setSheetName(defaultSheet);

    const mapNS = defaultMap(parsed.cols, parsed.groups, 'NS');
    const mapEW = defaultMap(parsed.cols, parsed.groups, 'EW');
    setMaps({ NS: mapNS, EW: mapEW });
  }, []);

  // Mount: Load Sample Data
  useEffect(() => {
    try {
      const wb = XLSX.read(sampleCSVData, { type: 'string' });
      const firstSheet = wb.SheetNames[0] || 'TS-ALL';
      const ws = wb.Sheets[firstSheet];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true }) as any[][];
      setSheetNames(wb.SheetNames);
      loadRowsData(rows, 'TR-All-YX-X0.0MLR.xlsx', firstSheet);
    } catch (e) {
      console.error('Failed to load sample data:', e);
    }
  }, [loadRowsData]);

  // File Upload Handler
  const handleFileUpload = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const reader = new FileReader();

    if (ext === 'csv' || ext === 'txt') {
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const rows = text.split(/\r?\n/).map((l) => l.split(','));
        setSheetNames(['Sheet1']);
        loadRowsData(rows, file.name, 'Sheet1');
      };
      reader.readAsText(file);
    } else {
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        setSheetNames(wb.SheetNames);
        const first = wb.SheetNames[0];
        const ws = wb.Sheets[first];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true }) as any[][];
        loadRowsData(rows, file.name, first);
      };
      reader.readAsArrayBuffer(file);
    }
  };

  // Re-run Calculation Pipeline
  useEffect(() => {
    if (!sheetData) return;

    const currentMap = maps[dir];
    if (!currentMap) return;

    const cF = sheetData.cols[currentMap.F];
    const cY = sheetData.cols[currentMap.Y];
    const gr = sheetData.groups[currentMap.grp];
    if (!cF || !cY || !gr) return;

    const CF = dir === 'NS' ? params.cfNS : params.cfEW;
    const EI = params.E * params.I;
    const gs = gr.items
      .filter((k) => currentMap.gauges[k]?.on && isFinite(currentMap.gauges[k]?.depth))
      .map((k) => ({ k, z: currentMap.gauges[k].depth, c: sheetData.cols[k] }))
      .sort((a, b) => a.z - b.z);

    if (!gs.length) return;

    // Determine direction sign
    const dSgn = dir === 'NS' ? -1 : 1;
    const s = -dSgn;
    const F = cF.vals;
    const Yv = cY.vals;

    // Find max force
    let Fmax = 0;
    let iMax = 0;
    for (let i = 0; i < F.length; i++) {
      if (isFinite(F[i]) && Math.abs(F[i]) > Fmax) {
        Fmax = Math.abs(F[i]);
        iMax = i;
      }
    }

    // Step calculation function
    const stepCalc = (targetF: number) => {
      let idx = -1;
      for (let i = 0; i < F.length; i++) {
        if (isFinite(F[i]) && F[i] >= targetF) {
          idx = i;
          break;
        }
      }
      if (idx < 0) return null;

      const fVal = F[idx];
      const yhVal = isFinite(Yv[idx]) ? Yv[idx] : 0;
      const zs: number[] = [];
      const Ms: number[] = [];

      gs.forEach((g) => {
        const eps = g.c.vals[idx];
        if (isFinite(eps)) {
          zs.push(g.z);
          Ms.push(s * CF * eps);
        }
      });

      const fit = fitM(zs, Ms, dir, params, fVal);
      if (!fit) return {
        fail: true,
        i: idx,
        F: fVal,
        yh: yhVal,
        zm: zs,
        Mm: Ms,
        Mz: () => 0,
        Vz: () => 0,
        Pz: () => 0,
        Yz: () => 0,
        Mb: () => 0,
        Vb: () => 0,
        pb: () => 0,
        yAt: () => 0,
      };

      const def = deflection(fit.Mb, params, fVal, yhVal, params.L);

      return {
        i: idx,
        F: fVal,
        yh: yhVal,
        zm: zs,
        Mm: Ms,
        a: fit.a,
        R2: fit.R2,
        Y0: def.Y0,
        T0: def.T0,
        Mz: fit.Mb,
        Vz: fit.Vb,
        Pz: fit.pb,
        Yz: def.yAt,
        Mb: fit.Mb,
        Vb: fit.Vb,
        pb: fit.pb,
        yAt: (z: number) => def.yAt(z) / 1000,
      };
    };

    // Calculate selected target forces
    const targets = params.forcesStr
      .split(/[,;\s]+/)
      .map(num)
      .filter((v) => isFinite(v) && v > 0);
    const sel = targets.map((t) => stepCalc(t)).filter((r): r is NonNullable<typeof r> => r !== null && !r.fail);

    // Calculate dense steps for P-Y curves
    const dense: NonNullable<ReturnType<typeof stepCalc>>[] = [];
    for (let k = 1; k <= params.nsteps; k++) {
      const r = stepCalc((Fmax * k) / params.nsteps * 0.999);
      if (r && !r.fail) dense.push(r);
    }

    // Depths
    const pyD = params.pyzStr
      .split(/[,;\s]+/)
      .map(num)
      .filter((v) => isFinite(v) && v >= 0);

    // Generate P-Y non-linear fits for each depth
    const pyData: { [key: number]: PyDataItem } = {};
    pyD.forEach((z) => {
      const ptsY: number[] = [];
      const ptsP: number[] = [];
      dense.forEach((r) => {
        const yVal = r.Yz(z); // in mm
        const pVal = r.Pz(z) / 1000; // in kN/m
        if (isFinite(yVal) && isFinite(pVal) && yVal > 0 && pVal > 0) {
          ptsY.push(yVal);
          ptsP.push(pVal);
        }
      });
      const hyp = fitHyp(ptsY, ptsP);
      const pow = fitPow(ptsY, ptsP);
      pyData[z] = { y: ptsY, p: ptsP, hyp, pow };
    });

    // Generate CSV data tables
    const pyPts: (string | number)[][] = [['method', 'z_m', 'z_over_D', 'F_N', 'y_mm', 'p_kN_m']];
    dense.forEach((r) => {
      pyD.forEach((z) => {
        pyPts.push([params.method, z, +(z / params.D).toFixed(2), +r.F.toFixed(2), +r.Yz(z).toFixed(4), +(r.Pz(z) / 1000).toFixed(4)]);
      });
    });

    const profRows: (string | number)[][] = [['F_N', 'z_m', 'M_Nm', 'V_N', 'p_Nm', 'y_mm']];
    const zmax = Math.max(params.L, params.z0, ...gs.map((g) => g.z));
    const top = -Math.max(params.e, params.hL);
    for (let k = 0; k <= 80; k++) {
      const z = top + ((zmax - top) * k) / 80;
      sel.forEach((r) => {
        profRows.push([+r.F.toFixed(1), +z.toFixed(4), +r.Mz(z).toFixed(3), +r.Vz(z).toFixed(2), +r.Pz(z).toFixed(2), +r.Yz(z).toFixed(4)]);
      });
    }

    setResults({
      fileName,
      d: dir,
      p: params,
      EI,
      CF,
      s,
      F,
      Yv,
      Fmax,
      gs,
      zs: gs.map((g) => g.z),
      sel,
      dense,
      pyD,
      pyData,
      iMax,
      pyPts,
      prof: profRows,
      sum: [],
    });
  }, [sheetData, maps, dir, params]);

  // Show Tooltip Handler
  const handleShowTip = (key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const item = tooltipDefinitions[key];
    if (!item) return;
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setActiveTooltip({
      item,
      pos: { x: Math.max(12, Math.min(rect.left - 140, window.innerWidth - 340)), y: rect.bottom + 8 },
    });
  };

  useEffect(() => {
    const closeTip = () => setActiveTooltip(null);
    window.addEventListener('click', closeTip);
    return () => window.removeEventListener('click', closeTip);
  }, []);

  // Jump to specific input field
  const handleJumpToField = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('ring-2', 'ring-[#800020]');
      setTimeout(() => el.classList.remove('ring-2', 'ring-[#800020]'), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1A202C]">
      {/* Header & Navigation */}
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNavClick={handleJumpToField}
      />

      <main className="max-w-[1540px] mx-auto px-2 sm:px-6 py-4 sm:py-6 overflow-x-hidden">
        {activeTab === 'report' ? (
          <AcademicPublicationReport
            results={results}
            onBackToDashboard={() => setActiveTab('cockpit')}
          />
        ) : (
          <div className="space-y-6">
            {/* Section 0: Setup Figures & Variables */}
            <Section0Variables onJumpToField={handleJumpToField} />

            {/* Cockpit Layout: Sidebar Inputs (Left) & Plot Cards (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full max-w-full">
              {/* Left Column: Form Controls (Sections 1 to 7) */}
              <div className="lg:col-span-5 xl:col-span-4 space-y-5 min-w-0 max-w-full">
                <Section1FileInput
                  fileName={fileName}
                  sheetName={sheetName}
                  sheetNames={sheetNames}
                  totalRows={sheetData?.n ?? 0}
                  totalCols={sheetData?.cols.length ?? 0}
                  onFileUpload={handleFileUpload}
                  onSheetChange={setSheetName}
                  onLoadSample={() => {
                    const wb = XLSX.read(sampleCSVData, { type: 'string' });
                    const first = wb.SheetNames[0] || 'TS-ALL';
                    const ws = wb.Sheets[first];
                    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true }) as any[][];
                    loadRowsData(rows, 'TR-All-YX-X0.0MLR.xlsx', first);
                  }}
                  onShowTip={handleShowTip}
                />

                <Section2DirectionColumns
                  dir={dir}
                  cols={sheetData?.cols ?? []}
                  groups={sheetData?.groups ?? []}
                  map={maps[dir]}
                  onDirChange={setDir}
                  onMapFieldChange={(field, val) => {
                    setMaps((prev) => ({
                      ...prev,
                      [dir]: prev[dir] ? { ...prev[dir]!, [field]: val } : null,
                    }));
                  }}
                  onGaugeToggle={(k, on) => {
                    setMaps((prev) => {
                      if (!prev[dir]) return prev;
                      const gauges = { ...prev[dir]!.gauges, [k]: { ...prev[dir]!.gauges[k], on } };
                      return { ...prev, [dir]: { ...prev[dir]!, gauges } };
                    });
                  }}
                  onGaugeDepthChange={(k, depth) => {
                    setMaps((prev) => {
                      if (!prev[dir]) return prev;
                      const gauges = { ...prev[dir]!.gauges, [k]: { ...prev[dir]!.gauges[k], depth } };
                      return { ...prev, [dir]: { ...prev[dir]!, gauges } };
                    });
                  }}
                  onShiftDepths={(offset) => {
                    setMaps((prev) => {
                      if (!prev[dir]) return prev;
                      const gauges = { ...prev[dir]!.gauges };
                      Object.keys(gauges).forEach((key) => {
                        const idx = parseInt(key, 10);
                        gauges[idx] = { ...gauges[idx], depth: Math.max(0, +(gauges[idx].depth + offset).toFixed(3)) };
                      });
                      return { ...prev, [dir]: { ...prev[dir]!, gauges } };
                    });
                  }}
                  onResetDepths={() => {
                    if (!sheetData) return;
                    setMaps((prev) => ({
                      ...prev,
                      [dir]: defaultMap(sheetData.cols, sheetData.groups, dir),
                    }));
                  }}
                  onShowTip={handleShowTip}
                />

                <Section3CalibrationPile
                  params={params}
                  onParamChange={(key, val) => setParams((prev) => ({ ...prev, [key]: val }))}
                  onShowTip={handleShowTip}
                />

                <Section4To7Settings
                  params={params}
                  onParamChange={(key, val) => setParams((prev) => ({ ...prev, [key]: val }))}
                  onAutoPickForces={() => {
                    if (!results) return;
                    const fMax = results.Fmax;
                    const fStep = Math.round(fMax / 5);
                    const newForces = [fStep, fStep * 2, fStep * 3, fStep * 4, Math.round(fMax)].join(', ');
                    setParams((prev) => ({ ...prev, forcesStr: newForces }));
                  }}
                  onShowTip={handleShowTip}
                />
              </div>

              {/* Right Column: Dynamic Plot Plates & Output Cards */}
              <div className="lg:col-span-7 xl:col-span-8 min-w-0 max-w-full">
                <PlotCards
                  results={results}
                  onOpenReport={() => setActiveTab('report')}
                  onMethodChange={(m) => setParams((prev) => ({ ...prev, method: m }))}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Tooltip Box */}
      <TooltipBox item={activeTooltip?.item ?? null} pos={activeTooltip?.pos ?? null} />

      {/* Step-by-Step Engineering Calculation Report Modal */}
      <ModalCalculationReport
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        results={results}
      />
    </div>
  );
};

export default App;
