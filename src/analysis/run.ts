/* Ported from ref/index.html:684-765 — DOM writes replaced by a returned RunOutcome. Do not change the logic. */
import { deflection } from "../core/deflection";
import { fitCubic, fitLinear, fitPoly } from "../core/fit";
import { ppEval } from "../core/pp";
import type { BC, FitParams, Method } from "../core/types";
import type { SheetView } from "../sheet/workbook";
import { methodErrors } from "./collect";
import { readRows } from "./rows";
import type { AllRow, Collected, DataRow, PyPoint, RowAnalysis, RunOutcome } from "./types";

export function analyseRow(r: DataRow, C: Collected, method: Method, bc: BC): RowAnalysis {
  const z = C.gs.map(g => g.z);
  const s = C.flip ? -1 : 1;
  const M = r.eps.map(v => s * v * C.cf);
  const P: FitParams = { L: C.L, e: C.e, EI: C.EI, h: C.h, polyML: C.polyML };
  const fit = method === "poly" ? fitPoly(z, M, r.F, P) : method === "lin" ? fitLinear(z, M, r.F, P) : fitCubic(z, M, r.F, P);
  const lvm = (C.flipL ? -1 : 1) * r.lv / 1000;          // LVDT in the displayed y convention
  const sy = C.flipY ? -1 : 1, sp = C.flipP ? -1 : 1;
  const d0 = deflection(fit.Mpp, r.F, P, bc, sy * lvm);  // internal y: M = EI·y''
  const d = sy === 1 ? d0 : { y: (zz: number) => -d0.y(zz), th: (zz: number) => -d0.th(zz), y0: -d0.y0, th0: -d0.th0 };
  const fitOut = sp === 1 ? fit : { ...fit, p: (x: number) => -fit.p(x),
    nodes: fit.nodes && fit.nodes.pn ? { ...fit.nodes, pn: fit.nodes.pn.map(v => -v) } : fit.nodes };
  return { z, M, fit: fitOut, d, P };
}

/**
 * Ref analyse() without the DOM. `colors` is the profile palette (display only).
 * Status text is composed exactly as Ref composes it.
 */
export function runAnalysis(C: Collected, sheet: SheetView, lastRow: string, method: Method, bc: BC, colors: string[]): RunOutcome {
  if (C.errs.length){ return { kind: "err", stage: "input", text: "กรุณาแก้ไข:\n• " + C.errs.join("\n• "), R: null }; }
  const merr = methodErrors(C, sheet, method, bc);
  if (merr.length){ return { kind: "err", stage: "method", text: "• " + merr.join("\n• "), methodErrors: merr, R: null }; }
  const { rows, skipped } = readRows(C, sheet, lastRow);
  if (!rows.length){ return { kind: "err", stage: "rows", text: "ไม่พบแถวข้อมูลที่ใช้ได้", R: null }; }

  // pick rows nearest each target F
  const sel = C.fT.map(t => {
    let best = 0; for (let k = 1; k < rows.length; k++) if (Math.abs(rows[k].F - t) < Math.abs(rows[best].F - t)) best = k;
    return { target: t, k: best };
  });

  // all rows for p–y and head response
  const t0 = performance.now();
  const all: AllRow[] = [];
  let failed = 0;
  for (const r of rows){
    try {
      const A = analyseRow(r, C, method, bc);
      all.push({ r, p: C.pyZ.map(z => A.fit.p(z)), y: C.pyZ.map(z => A.d.y(z)*1000),
                 y0: A.d.y0*1000, yh: Number.isFinite(C.h) ? A.d.y(-C.h)*1000 : NaN });
    } catch(e){ failed++; }
  }
  const dt = performance.now() - t0;

  // profiles for selected rows
  const nStep = Math.floor(C.L / C.dz + 1e-9);
  const zg = Array.from({length: nStep + 1}, (_,i) => +(i*C.dz).toFixed(10));
  if (C.L - zg[zg.length-1] > 1e-9) zg.push(C.L);         // always end at z = L
  const prof = sel.map((s, idx) => {
    const r = rows[s.k], A = analyseRow(r, C, method, bc);
    return { ...s, r, A, color: colors[idx % colors.length],
      M: zg.map(z => ppEval(A.fit.Mpp, z)), V: zg.map(z => A.fit.V(z)), p: zg.map(z => A.fit.p(z)),
      y: zg.map(z => A.d.y(z)*1000), epsFit: zg.map(z => ppEval(A.fit.Mpp, z)/((C.flip?-1:1)*C.cf)) };
  });

  // points on the p–y curves: every row, or the row nearest each target F
  let pyPts: PyPoint[];
  if (!C.pyT) pyPts = all.map(a => ({ target: NaN, a }));
  else pyPts = C.pyT.map(t => {
    let best = 0; for (let k = 1; k < all.length; k++) if (Math.abs(all[k].r.F - t) < Math.abs(all[best].r.F - t)) best = k;
    return { target: t, a: all[best] };
  });
  const R = { C, rows, sel, all, pyPts, prof, zg, method, bc };
  const w = [...C.warns];
  if (skipped) w.push(`ข้ามแถวที่มีค่าว่าง/ไม่ใช่ตัวเลข ${skipped} แถว`);
  if (failed) w.push(`คำนวณไม่สำเร็จ ${failed} แถว`);
  if (C.pyT){
    const Fs = all.map(a => a.r.F), fLo = Math.min(...Fs), fHi = Math.max(...Fs);
    const out = C.pyT.filter(t => t < fLo || t > fHi);
    if (out.length) w.push(`p–y: ค่า F เป้าหมาย ${out.length} ค่าอยู่นอกช่วงข้อมูล (${fLo.toFixed(1)}–${fHi.toFixed(1)} N) จะใช้แถวที่ใกล้ที่สุดแทน`);
    const dup = pyPts.length - new Set(pyPts.map(q => q.a.r.row)).size;
    if (dup) w.push(`p–y: มี ${dup} จุดที่ได้แถวข้อมูลซ้ำกัน (ΔF เล็กกว่าความละเอียดของข้อมูล)`);
  }
  if (method === "cub"){
    const bad = prof.some(s => { const mx = Math.max(...s.A.fit.nodes!.MM.map(Math.abs)); return Math.max(...s.M.map(Math.abs)) > 3*mx; });
    if (bad) w.push("Cubic spline: เส้นโมเมนต์มีค่าเกิน 3 เท่าของค่าที่ node — ควรตรวจสอบข้อมูล gauge");
  }
  const text = `วิเคราะห์ ${rows.length} แถว (${dt.toFixed(0)} ms) · gauge ${C.gs.length} ตัว` + (w.length ? "\n• " + w.join("\n• ") : "");
  return { kind: w.length ? "warn" : "ok", stage: "done", text, R, elapsedMs: dt };
}
