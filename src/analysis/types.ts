import type { BC, DeflectionResult, FitParams, FitResult, Method } from "../core/types";

/** Raw form values exactly as the DOM reports them (strings / checkbox booleans). */
export type FormValues = {
  hdrRow: string; d1Row: string; lastRow: string; fCol: string; lvCol: string;
  L: string; e: string; cf: string; h: string; Ep: string; sec: string; D: string; t: string; Iin: string;
  fTargets: string; pyDepths: string; dzStep: string; pyFmin: string; pyFmax: string; pyFstep: string;
  flip: boolean; tareS: boolean; tareF: boolean; tareL: boolean;
  flipL: boolean; flipP: boolean; flipY: boolean; polyML: boolean;
};

export type GaugeSel = { on?: boolean; z?: number };
export type Gauges = Record<string, GaugeSel>;
export type GaugeUse = { j: number; z: number; name: string };

export type Collected = {
  errs: string[]; warns: string[]; hr: number; dr: number; fc: number; lc: number; gs: GaugeUse[];
  L: number; e: number; cf: number; E: number; I: number; EI: number; h: number;
  flip: boolean; tareS: boolean; tareF: boolean; tareL: boolean;
  flipL: boolean; flipP: boolean; flipY: boolean; polyML: boolean;
  dz: number; pyT: number[] | null; fT: number[]; pyZ: number[];
};

export type DataRow = { row: number; F: number; eps: number[]; lv: number };

export type RowAnalysis = { z: number[]; M: number[]; fit: FitResult; d: DeflectionResult; P: FitParams };

export type AllRow = { r: DataRow; p: number[]; y: number[]; y0: number; yh: number };
export type Selected = { target: number; k: number };
export type Profile = Selected & {
  r: DataRow; A: RowAnalysis; color: string;
  M: number[]; V: number[]; p: number[]; y: number[]; epsFit: number[];
};
export type PyPoint = { target: number; a: AllRow };

export type AnalysisResult = {
  C: Collected; rows: DataRow[]; sel: Selected[]; all: AllRow[]; pyPts: PyPoint[];
  prof: Profile[]; zg: number[]; method: Method; bc: BC;
};

export type RunOutcome =
  | { kind: "err"; stage: "input" | "rows"; text: string; R: null }
  | { kind: "err"; stage: "method"; text: string; methodErrors: string[]; R: null }
  | { kind: "ok" | "warn"; stage: "done"; text: string; R: AnalysisResult; elapsedMs: number };
