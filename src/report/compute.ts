/* Runs the unchanged analysis pipeline once per fit method for the report. */
import { runAnalysis } from "../analysis/run";
import type { AnalysisResult, Collected } from "../analysis/types";
import type { BC, Method } from "../core/types";
import type { SheetView } from "../sheet/workbook";
import { COLORS } from "../ui/chart-theme";

export const METHODS: Method[] = ["poly", "lin", "cub"];

export type MethodResult = { method: Method; ok: true; R: AnalysisResult } | { method: Method; ok: false; error: string };

export type ReportData = {
  C: Collected; bc: BC; fileName: string; sheetName: string;
  /** human-readable section description, e.g. "ท่อกลม D = 60 mm, t = 3 mm" */
  section: string;
  methods: Record<Method, MethodResult>;
  rowChoices: { k: number; label: string }[];
  /** index into rowChoices (and into every successful R.prof) */
  row: number;
};

/** null when the inputs themselves are invalid or no data rows are usable (method-independent failures). */
export function computeReport(C: Collected, sheet: SheetView, lastRow: string, bc: BC,
                              meta: { fileName: string; sheetName: string; section?: string }, rowChoice: number): ReportData | null {
  const methods = {} as Record<Method, MethodResult>;
  for (const m of METHODS) {
    const out = runAnalysis(C, sheet, lastRow, m, bc, COLORS);
    if (out.stage === "input" || out.stage === "rows") return null;
    methods[m] = out.stage === "done" ? { method: m, ok: true, R: out.R } : { method: m, ok: false, error: out.text };
  }
  const first = METHODS.map(m => methods[m]).find(r => r.ok) as Extract<MethodResult, { ok: true }> | undefined;
  const rowChoices = first ? first.R.prof.map(s => ({ k: s.k, label: `F = ${s.r.F.toFixed(1)} N (row ${s.r.row})` })) : [];
  const row = rowChoice >= 0 && rowChoice < rowChoices.length ? rowChoice : 0;
  return { C, bc, fileName: meta.fileName, sheetName: meta.sheetName, section: meta.section ?? "", methods, rowChoices, row };
}
