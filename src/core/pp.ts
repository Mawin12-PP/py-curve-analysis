/* Ported verbatim from ref/index.html:285-316 — do not change. */
import type { PP } from "./types";

/* ---------- Piecewise polynomial (pp): breaks b[0..n], coefs c[i] in local t = z − b[i] ---------- */
export function ppPiece(pp: PP, z: number): number {
  const b = pp.b; let lo = 0, hi = b.length - 2;
  if (z <= b[0]) return 0;
  if (z >= b[hi]) return hi;
  while (lo < hi){ const mid = (lo + hi + 1) >> 1; if (b[mid] <= z) lo = mid; else hi = mid - 1; }
  return lo;
}
export function ppEval(pp: PP, z: number): number {
  const i = ppPiece(pp, z), c = pp.c[i], t = z - pp.b[i];
  let s = 0; for (let k = c.length - 1; k >= 0; k--) s = s*t + c[k];
  return s;
}
export const ppDeriv = (pp: PP): PP => ({ b: pp.b, c: pp.c.map(c => c.length > 1 ? c.slice(1).map((v,k) => v*(k+1)) : [0]) });
export const ppScale = (pp: PP, s: number): PP => ({ b: pp.b, c: pp.c.map(c => c.map(v => v*s)) });
/* exact integral from b[0]: F(b[0]) = start, continuous across breaks */
export function ppInteg(pp: PP, start=0): PP {
  const c2: number[][] = []; let K = start;
  for (let i = 0; i < pp.c.length; i++){
    const ci = [K, ...pp.c[i].map((v,k) => v/(k+1))];
    c2.push(ci);
    const h = pp.b[i+1] - pp.b[i];
    let s = 0; for (let k = ci.length - 1; k >= 0; k--) s = s*h + ci[k];
    K = s;
  }
  return { b: pp.b, c: c2 };
}
export const linInterp = (X: number[], Y: number[], x: number): number => {
  if (x <= X[0]) return Y[0];
  for (let i = 0; i < X.length - 1; i++) if (x <= X[i+1]) return Y[i] + (Y[i+1]-Y[i])*(x-X[i])/(X[i+1]-X[i]);
  return Y[Y.length-1];
};
