import * as XLSX from "xlsx";

export const GAUGE_DEPTHS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
export const CF = 0.05;           // N·m / µε
export const L = 0.9, E_ARM = 0.035;

/**
 * Deterministic synthetic lateral load test.
 * Columns: A Time (s) · B Load (N) · C LVDT (mm) · D..I SG1..SG6 (µε, "SGk 0.xm")
 */
export function makeRows(opts: { dirty: boolean; n?: number }): unknown[][] {
  const n = opts.n ?? 200;
  const header = ["Time (s)", "Load (N)", "LVDT (mm)", ...GAUGE_DEPTHS.map((z, k) => `SG${k + 1} ${z}m`)];
  const rows: unknown[][] = [header];
  for (let i = 0; i < n; i++) {
    const F = 2.5 * i + 0.4 * Math.sin(i * 0.7);
    const lv = 0.012 * F + 0.003 * Math.sin(i * 1.3) + 0.05;
    const eps = GAUGE_DEPTHS.map((z, k) => {
      const M = -F * (E_ARM + z) * (1 - z / L) ** 2;
      return M / CF + 0.8 * Math.sin(i * 0.9 + k) + 1.5;
    });
    rows.push([i * 0.5, F, lv, ...eps]);
  }
  if (opts.dirty) {
    rows.splice(51, 0, [null, null, null, null, null, null, null, null, null]);
    rows.splice(52, 0, [null, null, null, null, null, null, null, null, null]);
    (rows[80] as unknown[])[4] = "n/a";
    (rows[120] as unknown[])[1] = null;
  }
  return rows;
}

export function makeWorkbook(opts: { kind: "xlsx" | "csv"; dirty: boolean }): Uint8Array {
  const ws = XLSX.utils.aoa_to_sheet(makeRows({ dirty: opts.dirty }));
  if (opts.kind === "csv") return new TextEncoder().encode(XLSX.utils.sheet_to_csv(ws));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Data");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["note"], ["synthetic"]]), "Notes");
  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer);
}
