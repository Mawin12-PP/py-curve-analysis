/* Ported from ref/index.html:542-549 and 592-655 — $("x").value replaced by v.x, S.* by arguments. Do not change the logic. */
import { num, parseList } from "../core/format";
import type { BC, Method } from "../core/types";
import { colLetter, gaugeKey, headerOf, type SheetView } from "../sheet/workbook";
import type { Collected, FormValues, GaugeUse, Gauges } from "./types";

/* ---------- section properties ---------- */
export function sectionProps(v: Pick<FormValues, "sec" | "Ep" | "D" | "t" | "Iin">): { E: number; I: number; EI: number } {
  const sec = v.sec, E = num(v.Ep)*1e9;
  let I = NaN;
  if (sec === "hollow"){ const D = num(v.D)/1000, t = num(v.t)/1000; if (D > 0 && t > 0 && 2*t <= D) I = Math.PI/64*(D**4 - (D-2*t)**4); }
  else if (sec === "solid"){ const D = num(v.D)/1000; if (D > 0) I = Math.PI/64*D**4; }
  else I = num(v.Iin);
  return { E, I, EI: E*I };
}

/* ================================================================
   Collect inputs → validated parameter set
   ================================================================ */
export function collect(v: FormValues, sheet: SheetView, gauges: Gauges): Collected {
  const errs: string[] = [], warns: string[] = [];
  if (!sheet.aoa.length) errs.push("ยังไม่ได้โหลดไฟล์");
  const hr = +v.hdrRow, dr = +v.d1Row;
  if (!(dr > hr)) errs.push("แถวข้อมูลชุดแรกต้องอยู่หลังแถวชื่อคอลัมน์");
  const fc = v.fCol === "" ? -1 : +v.fCol;
  const lc = v.lvCol === "" ? -1 : +v.lvCol;
  if (fc < 0) errs.push("ยังไม่ได้เลือกคอลัมน์แรง F");
  const gs: GaugeUse[] = [];
  for (let j = 0; j < sheet.ncol; j++){ const g = gauges[gaugeKey(sheet, hr, j)]; if (g && g.on) gs.push({ j, z: g.z as number, name: headerOf(sheet, hr, j) || colLetter(sheet, j) }); }
  if (!gs.length) errs.push("ยังไม่ได้เลือกคอลัมน์ strain gauge");
  const noZ = gs.filter(g => !Number.isFinite(g.z)).map(g => colLetter(sheet, g.j));
  if (noZ.length) errs.push("ยังไม่ได้กรอกความลึก z ของคอลัมน์: " + noZ.join(", "));
  const L = num(v.L), e = num(v.e), cf = num(v.cf), h = num(v.h);
  const { E, I, EI } = sectionProps(v);
  if (!(L > 0)) errs.push("กรุณากรอกความยาวฝัง L > 0");
  if (!Number.isFinite(e) || e < 0) errs.push("กรุณากรอก e ≥ 0");
  if (!Number.isFinite(cf) || cf === 0) errs.push("กรุณากรอก CF (≠ 0)");
  if (!(E > 0)) errs.push("กรุณากรอก Ep > 0");
  if (!(I > 0)) errs.push("ข้อมูลหน้าตัดไม่ครบหรือไม่ถูกต้อง (I)");
  gs.sort((a,b) => a.z - b.z);
  for (let i = 1; i < gs.length; i++) if (Math.abs(gs[i].z - gs[i-1].z) < 1e-9) errs.push(`ความลึกซ้ำกัน: ${colLetter(sheet, gs[i-1].j)} และ ${colLetter(sheet, gs[i].j)} (z = ${gs[i].z})`);
  if (Number.isFinite(L)) gs.forEach(g => { if (g.z < 0 || g.z > L) errs.push(`gauge ${colLetter(sheet, g.j)} อยู่นอกช่วง 0 ≤ z ≤ L (z = ${g.z})`); });
  const fT = parseList(v.fTargets), pyZ = parseList(v.pyDepths);
  const dz = num(v.dzStep);
  if (!(dz > 0)) errs.push("กรุณากรอก step ความลึก Δz > 0");
  else if (Number.isFinite(L) && L > 0 && dz > L) errs.push("step ความลึก Δz ต้องไม่เกิน L");
  else if (Number.isFinite(L) && L / dz > 200000) errs.push("step ความลึก Δz เล็กเกินไป (เกิน 200,000 จุด)");
  const pyIn = [v.pyFmin, v.pyFmax, v.pyFstep].map(s => s.trim());
  let pyT: number[] | null = null;                         // null = use every row
  if (pyIn.some(s => s !== "")){
    const [f0, f1, df] = pyIn.map(num);
    if (pyIn.some(s => s === "")) errs.push("จุดบน p–y curve: กรอก F น้อยที่สุด, F มากที่สุด และ ΔF ให้ครบทั้ง 3 ช่อง (หรือเว้นว่างทั้งหมด)");
    else if (!(df > 0)) errs.push("จุดบน p–y curve: ΔF ต้องมากกว่า 0");
    else if (!(f1 >= f0)) errs.push("จุดบน p–y curve: F มากที่สุด ต้องไม่น้อยกว่า F น้อยที่สุด");
    else if ((f1 - f0)/df > 100000) errs.push("จุดบน p–y curve: ΔF เล็กเกินไป (เกิน 100,000 จุด)");
    else {
      const n = Math.floor((f1 - f0)/df + 1e-9);
      pyT = Array.from({length: n + 1}, (_,i) => +(f0 + i*df).toFixed(10));
      if (f1 - pyT[pyT.length-1] > 1e-9) pyT.push(f1);
    }
  }
  if (!fT.length) warns.push("ไม่ได้กรอกค่า F สำหรับกราฟ profile");
  if (Number.isFinite(L)) pyZ.forEach(z => { if (z < 0 || z > L) warns.push(`ความลึก p–y z = ${z} อยู่นอกช่วง 0–L จะไม่ถูกแสดง`); });
  return { errs, warns, hr, dr, fc, lc, gs, L, e, cf, E, I, EI, h,
           flip: v.flip, tareS: v.tareS, tareF: v.tareF, tareL: v.tareL,
           flipL: v.flipL, flipP: v.flipP, flipY: v.flipY, polyML: v.polyML, dz, pyT, fT, pyZ: pyZ.filter(z => z >= 0 && z <= L) };
}

/* method-specific checks (things we will not silently decide) */
export function methodErrors(C: Collected, sheet: SheetView, method: Method, bc: BC): string[] {
  const errs: string[] = [];
  if (method !== "poly"){
    const atTop = C.gs.filter(g => Math.abs(g.z) < 1e-9), atTip = C.gs.filter(g => Math.abs(g.z - C.L) < 1e-9);
    if (atTop.length) errs.push(`มี gauge ที่ z = 0 (${atTop.map(g=>colLetter(sheet, g.j)).join(", ")}) ซ้ำกับจุด BC M(0) = −F·e — เส้นโค้งผ่านทั้งสองจุดพร้อมกันไม่ได้ กรุณาแก้ความลึกหรือไม่เลือกคอลัมน์นั้น`);
    if (atTip.length) errs.push(`มี gauge ที่ z = L (${atTip.map(g=>colLetter(sheet, g.j)).join(", ")}) ซ้ำกับจุด BC M(L) = 0 — กรุณาแก้ความลึกหรือไม่เลือกคอลัมน์นั้น`);
  }
  if (bc !== 1 && C.lc < 0) errs.push("BC (2) และ (3) ต้องเลือกคอลัมน์ LVDT");
  if (bc === 2 && !(C.h >= 0)) errs.push("BC (2) ต้องกรอกความสูง LVDT เหนือผิวดิน h");
  return errs;
}
