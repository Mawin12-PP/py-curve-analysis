/* Sheet access helpers — ported from ref/index.html:452-465, 492-496 (S.* replaced by a SheetView argument). */
import * as XLSX from "xlsx";

export type SheetView = { aoa: unknown[][]; r0: number; c0: number; ncol: number };

export const EMPTY_SHEET: SheetView = { aoa: [], r0: 0, c0: 0, ncol: 0 };

export function readWorkbook(data: Uint8Array): XLSX.WorkBook {
  return XLSX.read(new Uint8Array(data), { type:"array" });
}

/** Ref selectSheet(): an empty sheet clears aoa but keeps the previous r0/c0/ncol. */
export function loadSheet(wb: XLSX.WorkBook, name: string, prev: SheetView): SheetView {
  const ws = wb.Sheets[name];
  if (!ws || !ws["!ref"]) return { ...prev, aoa: [] };
  const rg = XLSX.utils.decode_range(ws["!ref"]);
  return {
    r0: rg.s.r, c0: rg.s.c, ncol: rg.e.c - rg.s.c + 1,
    aoa: XLSX.utils.sheet_to_json(ws, { header:1, raw:true, defval:null, blankrows:true }) as unknown[][],
  };
}

export const colLetter = (v: SheetView, j: number): string => XLSX.utils.encode_col(v.c0 + j);
export const excelRow = (v: SheetView, i: number): number => v.r0 + i + 1;
export const aoaIdx = (v: SheetView, r: number): number => r - 1 - v.r0;

export function headerOf(v: SheetView, hdrRow: number, j: number): string {
  const hi = aoaIdx(v, hdrRow), row = v.aoa[hi] || [];
  const x = row[j]; return x === null || x === undefined ? "" : String(x);
}
export function gaugeKey(v: SheetView, hdrRow: number, j: number): string { return colLetter(v, j) + "|" + headerOf(v, hdrRow, j); }
