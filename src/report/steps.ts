/*
 * Intermediate quantities for the report's worked example.
 * Every expression is copied from src/core and src/analysis (same order, same operators) so the final values
 * equal the core results bit-for-bit — enforced by tests/report.steps.test.ts. Core files are not modified.
 */
import { solve } from "../core/linalg";
import { ppEval, ppInteg, ppScale } from "../core/pp";
import { nodesOf } from "../core/fit";
import { yAbove } from "../core/deflection";
import type { BC, FitParams, PP } from "../core/types";
import type { Collected, DataRow } from "../analysis/types";

/** src/analysis/run.ts analyseRow(): z, sign and M = s·ε·CF */
export function strainSteps(r: DataRow, C: Collected): { z: number[]; eps: number[]; sign: 1 | -1; M: number[] } {
  const z = C.gs.map(g => g.z);
  const s = C.flip ? -1 : 1;
  const M = r.eps.map(v => s * v * C.cf);
  return { z, eps: r.eps, sign: s, M };
}

/** Normal equations exactly as src/core/linalg.ts lsq() builds them. */
function normalEq(basis: number[][], y: number[]): { A: number[][]; b: number[] } {
  const m = basis.length;
  const A = Array.from({length:m}, (_,i) => Array.from({length:m}, (_,j) => basis[i].reduce((s,v,k) => s + v*basis[j][k], 0)));
  const b = basis.map(Bi => Bi.reduce((s,v,k) => s + v*y[k], 0));
  return { A, b };
}

export type PolySteps = {
  r: number[]; withML: boolean; b3?: number[]; b4?: number[]; rr?: number[]; K?: number;
  basis: number[][]; A: number[][]; b: number[]; a: number[]; Mfit: number[]; R2: number; RMSE: number;
};

/** src/core/fit.ts fitPoly() */
export function polySteps(z: number[], M: number[], F: number, P: FitParams): PolySteps {
  const { L, e } = P;
  const a = [-F*e, -F, 0, 0, 0, 0];
  const r = z.map((zi,i) => M[i] + F*e + F*zi);
  let out: Pick<PolySteps, "withML" | "b3" | "b4" | "rr" | "K" | "basis" | "A" | "b">;
  if (P.polyML){
    const L2 = L*L, L5 = L**5, K = F*e + F*L;
    const b3 = z.map(zi => zi**3 - zi**5/L2);
    const b4 = z.map(zi => zi**4 - zi**5/L);
    const rr = r.map((ri,i) => ri - K*z[i]**5/L5);
    const basis = [b3, b4], ne = normalEq(basis, rr);
    const [a3, a4] = solve(ne.A, ne.b);
    a[3] = a3; a[4] = a4; a[5] = (K - a3*L**3 - a4*L**4)/L5;
    out = { withML: true, b3, b4, rr, K, basis, A: ne.A, b: ne.b };
  } else {
    const basis = [z.map(v=>v**3), z.map(v=>v**4), z.map(v=>v**5)], ne = normalEq(basis, r);
    const [a3, a4, a5] = solve(ne.A, ne.b);
    a[3] = a3; a[4] = a4; a[5] = a5;
    out = { withML: false, basis, A: ne.A, b: ne.b };
  }
  const Mpp: PP = { b: [0, L], c: [a] };
  const Mfit = z.map(v => ppEval(Mpp, v));
  const mean = M.reduce((s,v)=>s+v,0)/M.length;
  const ssr = M.reduce((s,v,i)=>s+(v-Mfit[i])**2,0), sst = M.reduce((s,v)=>s+(v-mean)**2,0);
  return { ...out, r, a, Mfit, R2: sst > 0 ? 1 - ssr/sst : NaN, RMSE: Math.sqrt(ssr/M.length) };
}

export type LinNode = { i: number; h1: number; h2: number; V: number; p: number; kind: "bc" | "central" | "end" };

/** src/core/fit.ts fitLinear() */
export function linearSteps(z: number[], M: number[], F: number, P: FitParams): { Z: number[]; MM: number[]; slope: number[]; nodes: LinNode[] } {
  const { Z, MM } = nodesOf(z, M, F, P), n = Z.length - 1;
  const slope: number[] = [];
  for (let i = 0; i < n; i++) slope.push((MM[i+1]-MM[i])/(Z[i+1]-Z[i]));
  const nodes: LinNode[] = [{ i: 0, h1: NaN, h2: NaN, V: -F, p: 0, kind: "bc" }];
  for (let i = 1; i < n; i++){
    const h1 = Z[i]-Z[i-1], h2 = Z[i+1]-Z[i];
    const V = -h2/(h1*(h1+h2))*MM[i-1] + (h2-h1)/(h1*h2)*MM[i] + h1/(h2*(h1+h2))*MM[i+1];
    const p = -2*( MM[i-1]/(h1*(h1+h2)) - MM[i]/(h1*h2) + MM[i+1]/(h2*(h1+h2)) );
    nodes.push({ i, h1, h2, V, p, kind: "central" });
  }
  {
    const h1 = Z[n-1]-Z[n-2], h2 = Z[n]-Z[n-1];
    const V = h2/(h1*(h1+h2))*MM[n-2] - (h1+h2)/(h1*h2)*MM[n-1] + (h1+2*h2)/(h2*(h1+h2))*MM[n];
    const p = -2*( MM[n-2]/(h1*(h1+h2)) - MM[n-1]/(h1*h2) + MM[n]/(h2*(h1+h2)) );
    nodes.push({ i: n, h1, h2, V, p, kind: "end" });
  }
  return { Z, MM, slope, nodes };
}

export type CubicSteps = { Z: number[]; MM: number[]; h: number[]; zk: number; u: number[]; w: number[]; ipUW: number; ipWW: number; Mk: number; m: number[]; coef: number[][] };

/** src/core/fit.ts fitCubic() */
export function cubicSteps(z: number[], M: number[], F: number, P: FitParams): CubicSteps {
  const base = nodesOf(z, M, F, P);
  const zk = base.Z[1] / 2;
  const Z = [0, zk, ...base.Z.slice(1)], n = Z.length - 1;
  const h: number[] = []; for (let i = 0; i < n; i++) h.push(Z[i+1]-Z[i]);
  const mOf = (Mk: number) => {
    const MM = [base.MM[0], Mk, ...base.MM.slice(1)];
    const A = Array.from({length:n+1}, () => new Array<number>(n+1).fill(0)), b = new Array<number>(n+1).fill(0);
    A[0][0] = 1; b[0] = 0;
    A[1][0] = -h[0]/3; A[1][1] = -h[0]/6;
    b[1] = -F - (MM[1]-MM[0])/h[0];
    for (let i = 1; i < n; i++){
      const r = i + 1;
      A[r][i-1] = h[i-1]; A[r][i] = 2*(h[i-1]+h[i]); A[r][i+1] = h[i];
      b[r] = 6*((MM[i+1]-MM[i])/h[i] - (MM[i]-MM[i-1])/h[i-1]);
    }
    return solve(A, b);
  };
  const ip = (a: number[], b: number[]) => { let s = 0; for (let i = 0; i < n; i++) s += h[i]/6*(2*a[i]*b[i] + a[i]*b[i+1] + a[i+1]*b[i] + 2*a[i+1]*b[i+1]); return s; };
  const u = mOf(0), w = mOf(1).map((v,i) => v - u[i]);
  const ipUW = ip(u, w), ipWW = ip(w, w);
  const Mk = -ipUW / ipWW;
  const MM = [base.MM[0], Mk, ...base.MM.slice(1)];
  const m = u.map((v,i) => v + Mk*w[i]);
  const coef: number[][] = [];
  for (let i = 0; i < n; i++){
    coef.push([MM[i], (MM[i+1]-MM[i])/h[i] - h[i]*(2*m[i]+m[i+1])/6, m[i]/2, (m[i+1]-m[i])/(6*h[i])]);
  }
  return { Z, MM, h, zk, u, w, ipUW, ipWW, Mk, m, coef };
}

/** src/core/deflection.ts deflection() — integration constants in the internal sign convention (before flipY). */
export function deflectionSteps(Mpp: PP, F: number, P: FitParams, bc: BC, lv: number): { EI: number; YL: number; TL: number; A?: number; lv: number; C1: number; C2: number } {
  const th = ppInteg(ppScale(Mpp, 1/P.EI), 0), Yp = ppInteg(th, 0);
  const L = P.L, YL = ppEval(Yp, L), TL = ppEval(th, L);
  let C1: number, C2: number, A: number | undefined;
  if (bc === 1){ C2 = -TL; C1 = -YL - C2*L; }
  else if (bc === 2){
    A = yAbove(P.h, 0, 0, F, P);
    C2 = (-YL - lv + A)/(L + P.h); C1 = -YL - C2*L;
  } else { C1 = lv; C2 = (-YL - C1)/L; }
  return { EI: P.EI, YL, TL, A, lv, C1, C2 };
}

/** LVDT value passed to deflection() by analyseRow(): sy · (flipL ? −1 : 1) · lv / 1000 */
export function lvInternal(r: DataRow, C: Collected): number {
  const lvm = (C.flipL ? -1 : 1) * r.lv / 1000;
  const sy = C.flipY ? -1 : 1;
  return sy * lvm;
}
