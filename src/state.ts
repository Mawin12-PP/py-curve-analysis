import type { WorkBook } from "xlsx";
import type { AnalysisResult, Collected, Gauges } from "./analysis/types";

/** Inputs of the last successful analysis, frozen for the report. */
export type ReportInput = { C: Collected; sheet: SheetView; lastRow: string; sheetName: string; section: string };
import type { BC, Method } from "./core/types";
import { EMPTY_SHEET, type SheetView } from "./sheet/workbook";

/** Application state (Ref `S`, ref/index.html:435). */
export const S: {
  wb: WorkBook | null; fileName: string; sheet: SheetView; gauges: Gauges;
  method: Method; bc: BC; R: AnalysisResult | null; report: ReportInput | null;
} = { wb: null, fileName: "", sheet: { ...EMPTY_SHEET }, gauges: {}, method: "poly", bc: 1, R: null, report: null };
