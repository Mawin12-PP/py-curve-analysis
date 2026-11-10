/** Piecewise polynomial: breaks b[0..n], coefficients c[i] in local t = z − b[i]. */
export type PP = { b: number[]; c: number[][] };

export type FitParams = { L: number; e: number; EI: number; h: number; polyML: boolean };

export type FitNodes = { Z: number[]; MM: number[]; Vn?: number[]; pn?: number[] };

export type FitResult = {
  Mpp: PP;
  V: (z: number) => number;
  p: (z: number) => number;
  coef?: number[];
  R2?: number;
  RMSE?: number;
  m?: number[];
  nodes?: FitNodes;
  knot?: { z: number; M: number };
};

export type DeflectionResult = {
  y: (z: number) => number;
  th: (z: number) => number;
  y0: number;
  th0: number;
};

export type Method = "poly" | "lin" | "cub";
export type BC = 1 | 2 | 3;
