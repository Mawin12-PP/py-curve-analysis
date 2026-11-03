export type Direction = 'NS' | 'EW';

export interface GaugeInfo {
  depth: number;
  dir: 'NS' | 'EW' | '?';
}

export interface ColInfo {
  j: number;
  L: string;
  name: string;
  vals: Float64Array;
  nz: boolean;
  g: GaugeInfo | null;
}

export interface SheetGroup {
  dir: string;
  items: number[];
  lastJ: number;
  label: string;
}

export interface SheetData {
  cols: ColInfo[];
  n: number;
  hdrRow: number;
  dataRow: number;
  groups: SheetGroup[];
}

export interface GaugeState {
  on: boolean;
  depth: number;
}

export interface DirectionMap {
  F: number;
  Y: number;
  grp: number;
  gauges: { [key: number]: GaugeState };
}

export interface AnalysisParams {
  cfNS: number;
  cfEW: number;
  E: number;
  I: number;
  D: number;
  L: number;
  e: number;
  hL: number;
  z0: number;
  deg: number;
  nsteps: number;
  method: 'poly' | 'lin' | 'cub';
  bcM: boolean;
  bcV: boolean;
  bcTip: boolean;
  forcesStr: string;
  pyzStr: string;
}

export interface HyperbolicFit {
  a: number;
  b: number;
  k: number;
  pu: number;
  R2: number;
  f: (y: number) => number;
}

export interface PowerFit {
  A: number;
  n: number;
  R2: number;
  f: (y: number) => number;
}

export interface PyDataItem {
  y: number[];
  p: number[];
  hyp: HyperbolicFit | null;
  pow: PowerFit | null;
}

export interface LoadStepResult {
  fail?: boolean;
  i: number;
  F: number;
  yh: number;
  zm: number[];
  Mm: number[];
  a?: number[];
  R2?: number;
  Y0?: number;
  T0?: number;
  Mz: (z: number) => number;
  Vz: (z: number) => number;
  Pz: (z: number) => number;
  Yz: (z: number) => number;
  Mb: (z: number) => number;
  Vb: (z: number) => number;
  pb: (z: number) => number;
  yAt: (z: number) => number;
}

export interface ActiveGauge {
  k: number;
  z: number;
  c: ColInfo;
}

export interface CalculationResults {
  fileName?: string;
  d: Direction;
  p: AnalysisParams;
  EI: number;
  CF: number;
  s: number;
  F: Float64Array;
  Yv: Float64Array;
  Fmax: number;
  gs: ActiveGauge[];
  zs: number[];
  sel: LoadStepResult[];
  dense: LoadStepResult[];
  pyD: number[];
  pyData: { [key: number]: PyDataItem };
  iMax: number;
  pyPts?: (string | number)[][];
  prof?: (string | number)[][];
  sum?: (string | number)[][];
}

export interface TooltipItem {
  t: string;
  what?: string;
  where?: string;
  how?: string;
  use?: string;
}

export interface MarkerDef {
  targetX: number;
  targetY: number;
  labelX: number;
  labelY: number;
  text: string;
  kind?: string;
}

export interface LegendDef {
  code: string;
  title: string;
  desc: string;
  targetId?: string;
}

export interface FigureDef {
  id: string;
  title: string;
  srcTitle: string;
  W: number;
  H: number;
  base64Src: string;
  markers: MarkerDef[];
  legend: LegendDef[];
}
