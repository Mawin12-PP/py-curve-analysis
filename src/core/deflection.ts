/* Ported verbatim from ref/index.html:405-430 — do not change. */
import { ppEval, ppInteg, ppScale } from "./pp";
import type { BC, DeflectionResult, FitParams, PP } from "./types";

/* ================================================================
   Deflection  (EI y'' = M, z positive downward, y in m internally)
   ================================================================ */
export function yAbove(s: number, C1: number, C2: number, F: number, P: FitParams): number {          // deflection at height s above ground (z = −s)
  const { e, EI } = P;
  const Fm = -F;                           // above ground: M = −F(e + z), V = −F
  if (s <= e) return C1 - C2*s + Fm/EI*(e*s*s/2 - s**3/6);
  const ye = C1 - C2*e + Fm/EI*(e**3/3);
  const te = C2 - Fm*e*e/(2*EI);
  return ye - te*(s - e);
}
export function deflection(Mpp: PP, F: number, P: FitParams, bc: BC, lv: number): DeflectionResult {
  const th = ppInteg(ppScale(Mpp, 1/P.EI), 0), Yp = ppInteg(th, 0);
  const L = P.L, YL = ppEval(Yp, L), TL = ppEval(th, L);
  let C1: number, C2: number;
  if (bc === 1){ C2 = -TL; C1 = -YL - C2*L; }
  else if (bc === 2){
    const A = yAbove(P.h, 0, 0, F, P);
    C2 = (-YL - lv + A)/(L + P.h); C1 = -YL - C2*L;
  } else { C1 = lv; C2 = (-YL - C1)/L; }
  return {
    y: z => z >= 0 ? ppEval(Yp, z) + C1 + C2*z : yAbove(-z, C1, C2, F, P),
    th: z => ppEval(th, z) + C2,
    y0: C1, th0: C2
  };
}
