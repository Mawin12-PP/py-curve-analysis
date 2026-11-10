/* Ported from ref/index.html:657-682 — $("lastRow").value replaced by the lastRow argument. Do not change the logic. */
import { num } from "../core/format";
import { aoaIdx, excelRow, type SheetView } from "../sheet/workbook";
import type { Collected, DataRow } from "./types";

/* read numeric rows */
export function readRows(C: Collected, sheet: SheetView, lastRow: string): { rows: DataRow[]; skipped: number } {
  const i0 = aoaIdx(sheet, C.dr);
  const lastIn = num(lastRow);
  const i1 = Number.isFinite(lastIn) ? Math.min(aoaIdx(sheet, lastIn), sheet.aoa.length - 1) : sheet.aoa.length - 1;
  const rows: DataRow[] = []; let skipped = 0;
  for (let i = i0; i <= i1; i++){
    const r = sheet.aoa[i]; if (!r) { continue; }
    const F = num(r[C.fc]); const eps = C.gs.map(g => num(r[g.j]));
    const lv = C.lc >= 0 ? num(r[C.lc]) : NaN;
    const blank = !Number.isFinite(F) && eps.every(v => !Number.isFinite(v));
    if (blank) continue;
    if (!Number.isFinite(F) || eps.some(v => !Number.isFinite(v))){ skipped++; continue; }
    rows.push({ row: excelRow(sheet, i), F, eps, lv });
  }
  if (rows.length){
    const b = rows[0];
    const bE = b.eps.slice(), bF = b.F, bL = b.lv;
    rows.forEach(r => {
      if (C.tareS) r.eps = r.eps.map((v,k) => v - bE[k]);
      if (C.tareF) r.F -= bF;
      if (C.tareL && Number.isFinite(bL)) r.lv -= bL;
    });
  }
  return { rows, skipped };
}
