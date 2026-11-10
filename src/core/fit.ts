/* Ported verbatim from ref/index.html:318-403 — do not change. */
import { lsq, solve } from "./linalg";
import { linInterp, ppDeriv, ppEval, ppScale } from "./pp";
import type { FitParams, FitResult, PP } from "./types";

/* ================================================================
   Fitting methods  (z sorted ascending, M in N·m, F in N)
   ================================================================ */
export function fitPoly(z: number[], M: number[], F: number, P: FitParams): FitResult {
  const { L, e } = P;
  const a = [-F*e, -F, 0, 0, 0, 0];
  const r = z.map((zi,i) => M[i] + F*e + F*zi);
  if (P.polyML){
    if (z.length < 2) throw new Error("Polynomial (มี M(L)=0) ต้องมี gauge อย่างน้อย 2 ตัว");
    const L2 = L*L, L5 = L**5, K = F*e + F*L;
    const b3 = z.map(zi => zi**3 - zi**5/L2);
    const b4 = z.map(zi => zi**4 - zi**5/L);
    const rr = r.map((ri,i) => ri - K*z[i]**5/L5);
    const [a3, a4] = lsq([b3, b4], rr);
    a[3] = a3; a[4] = a4; a[5] = (K - a3*L**3 - a4*L**4)/L5;
  } else {
    if (z.length < 3) throw new Error("Polynomial ต้องมี gauge อย่างน้อย 3 ตัว");
    const [a3, a4, a5] = lsq([z.map(v=>v**3), z.map(v=>v**4), z.map(v=>v**5)], r);
    a[3] = a3; a[4] = a4; a[5] = a5;
  }
  const Mpp: PP = { b: [0, L], c: [a] };
  const Vpp = ppDeriv(Mpp), ppp = ppScale(ppDeriv(Vpp), -1);
  const Mfit = z.map(v => ppEval(Mpp, v));
  const mean = M.reduce((s,v)=>s+v,0)/M.length;
  const ssr = M.reduce((s,v,i)=>s+(v-Mfit[i])**2,0), sst = M.reduce((s,v)=>s+(v-mean)**2,0);
  return { Mpp, V: x => ppEval(Vpp, x), p: x => ppEval(ppp, x), coef: a,
           R2: sst > 0 ? 1 - ssr/sst : NaN, RMSE: Math.sqrt(ssr/M.length) };
}
export function nodesOf(z: number[], M: number[], F: number, P: FitParams): { Z: number[]; MM: number[] } {
  return { Z: [0, ...z, P.L], MM: [-F*P.e, ...M, 0] };
}
export function fitLinear(z: number[], M: number[], F: number, P: FitParams): FitResult {
  const { Z, MM } = nodesOf(z, M, F, P), n = Z.length - 1;
  if (n < 2) throw new Error("B-spline linear ต้องมีจุดอย่างน้อย 3 จุด");
  const c: number[][] = [];
  for (let i = 0; i < n; i++) c.push([MM[i], (MM[i+1]-MM[i])/(Z[i+1]-Z[i])]);
  const Mpp: PP = { b: Z, c };
  const Vn = new Array<number>(n+1), pn = new Array<number>(n+1);
  Vn[0] = -F; pn[0] = 0;                                   // BC at z = 0
  for (let i = 1; i < n; i++){
    const h1 = Z[i]-Z[i-1], h2 = Z[i+1]-Z[i];
    Vn[i] = -h2/(h1*(h1+h2))*MM[i-1] + (h2-h1)/(h1*h2)*MM[i] + h1/(h2*(h1+h2))*MM[i+1];
    pn[i] = -2*( MM[i-1]/(h1*(h1+h2)) - MM[i]/(h1*h2) + MM[i+1]/(h2*(h1+h2)) );
  }
  { // z = L : one-sided 3-point formulas on nodes n-2, n-1, n
    const h1 = Z[n-1]-Z[n-2], h2 = Z[n]-Z[n-1];
    Vn[n] = h2/(h1*(h1+h2))*MM[n-2] - (h1+h2)/(h1*h2)*MM[n-1] + (h1+2*h2)/(h2*(h1+h2))*MM[n];
    pn[n] = -2*( MM[n-2]/(h1*(h1+h2)) - MM[n-1]/(h1*h2) + MM[n]/(h2*(h1+h2)) );
  }
  return { Mpp, V: x => linInterp(Z, Vn, x), p: x => linInterp(Z, pn, x), nodes: { Z, MM, Vn, pn } };
}
export function fitCubic(z: number[], M: number[], F: number, P: FitParams): FitResult {
  // nodes: (0, −F·e), free knot (z1/2, Mk), gauges (z_i, M_i), (L, 0)
  const base = nodesOf(z, M, F, P);
  const zk = base.Z[1] / 2;
  const Z = [0, zk, ...base.Z.slice(1)], n = Z.length - 1;
  if (n < 3) throw new Error("Cubic spline ต้องมีจุดอย่างน้อย 3 จุด");
  const h: number[] = []; for (let i = 0; i < n; i++) h.push(Z[i+1]-Z[i]);
  // for a given Mk: m = M''(nodes) from S''(0)=0, S'(0)=-F and C² continuity (linear in Mk)
  const mOf = (Mk: number) => {
    const MM = [base.MM[0], Mk, ...base.MM.slice(1)];
    const A = Array.from({length:n+1}, () => new Array<number>(n+1).fill(0)), b = new Array<number>(n+1).fill(0);
    A[0][0] = 1; b[0] = 0;                                 // S''(0) = 0  (p = 0)
    A[1][0] = -h[0]/3; A[1][1] = -h[0]/6;                  // S'(0) = -F  (V = -F)
    b[1] = -F - (MM[1]-MM[0])/h[0];
    for (let i = 1; i < n; i++){                           // C² continuity at interior nodes
      const r = i + 1;
      A[r][i-1] = h[i-1]; A[r][i] = 2*(h[i-1]+h[i]); A[r][i+1] = h[i];
      b[r] = 6*((MM[i+1]-MM[i])/h[i] - (MM[i]-MM[i-1])/h[i-1]);
    }
    return solve(A, b);
  };
  // ∫(S'')² dz as inner product (S'' linear per interval)
  const ip = (a: number[], b: number[]) => { let s = 0; for (let i = 0; i < n; i++) s += h[i]/6*(2*a[i]*b[i] + a[i]*b[i+1] + a[i+1]*b[i] + 2*a[i+1]*b[i+1]); return s; };
  const u = mOf(0), w = mOf(1).map((v,i) => v - u[i]);
  const Mk = -ip(u, w) / ip(w, w);                         // minimise ∫(M'')² dz
  const MM = [base.MM[0], Mk, ...base.MM.slice(1)];
  const m = u.map((v,i) => v + Mk*w[i]);
  const c: number[][] = [];
  for (let i = 0; i < n; i++){
    c.push([MM[i], (MM[i+1]-MM[i])/h[i] - h[i]*(2*m[i]+m[i+1])/6, m[i]/2, (m[i+1]-m[i])/(6*h[i])]);
  }
  const Mpp: PP = { b: Z, c };
  const Vpp = ppDeriv(Mpp), ppp = ppScale(ppDeriv(Vpp), -1);
  return { Mpp, V: x => ppEval(Vpp, x), p: x => ppEval(ppp, x), m, nodes: { Z, MM }, knot: { z: zk, M: Mk } };
}
