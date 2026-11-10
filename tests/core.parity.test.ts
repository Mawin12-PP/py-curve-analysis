import { beforeAll, describe, expect, it } from "vitest";
import { loadRef, type RefHandle } from "./helpers/ref-harness";
import { expectBitEqual } from "./helpers/bit-equal";
import { fmt, num, parseList } from "../src/core/format";
import { lsq, solve } from "../src/core/linalg";
import { linInterp, ppDeriv, ppEval, ppInteg, ppPiece, ppScale } from "../src/core/pp";
import { fitCubic, fitLinear, fitPoly, nodesOf } from "../src/core/fit";
import { deflection, yAbove } from "../src/core/deflection";
import type { FitParams } from "../src/core/types";

let ref: RefHandle;
beforeAll(async () => { ref = await loadRef(); });

const CASES: { name: string; z: number[]; M: number[]; F: number; P: FitParams }[] = [
  { name: "6 gauges", z: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6], M: [-12.1, -15.3, -13.9, -9.7, -5.2, -1.9], F: 210.4,
    P: { L: 0.9, e: 0.035, EI: 6.21e4, h: 0.02, polyML: true } },
  { name: "4 uneven", z: [0.07, 0.19, 0.42, 0.71], M: [-3.3, -6.12, -4.05, -0.6], F: 88.8,
    P: { L: 0.9, e: 0.035, EI: 1.3e4, h: 0.1, polyML: false } },
  { name: "3 gauges", z: [0.1, 0.3, 0.6], M: [7.1, 9.9, 2.2], F: -150.5,
    P: { L: 1.2, e: 0, EI: 2.2e5, h: 0, polyML: true } },
  { name: "2 gauges", z: [0.2, 0.5], M: [-4.4, -1.1], F: 40, P: { L: 0.9, e: 0.05, EI: 8.0e3, h: 0.3, polyML: true } },
];

const grid = (L: number, n = 4000) => Array.from({ length: n + 1 }, (_, i) => L * i / n);

function compareFit(a: any, b: any, L: number) {
  expectBitEqual(a, b);
  const zs = grid(L);
  expectBitEqual(zs.map(z => a.V(z)), zs.map(z => b.V(z)), "V");
  expectBitEqual(zs.map(z => a.p(z)), zs.map(z => b.p(z)), "p");
  expectBitEqual(zs.map(z => ppEval(a.Mpp, z)), zs.map(z => ref.eval("ppEval")(b.Mpp, z)), "M");
}

describe("core parity with ref", () => {
  for (const c of CASES) {
    for (const [name, fn] of [["fitPoly", fitPoly], ["fitLinear", fitLinear], ["fitCubic", fitCubic]] as const) {
      it(`${name} — ${c.name}`, () => {
        const refFn = ref.eval(name);
        let refErr: string | null = null, newErr: string | null = null, a: any, b: any;
        try { b = refFn(c.z, c.M, c.F, c.P); } catch (e: any) { refErr = e.message; }
        try { a = fn(c.z, c.M, c.F, c.P); } catch (e: any) { newErr = e.message; }
        expect(newErr).toBe(refErr);
        if (!refErr) compareFit(a, b, c.P.L);
      });
    }
    for (const bc of [1, 2, 3] as const) {
      it(`deflection bc${bc} — ${c.name}`, () => {
        const b0 = ref.eval("fitCubic")(c.z, c.M, c.F, c.P), a0 = fitCubic(c.z, c.M, c.F, c.P);
        const lv = 0.0012;
        const a = deflection(a0.Mpp, c.F, c.P, bc, lv), b = ref.eval("deflection")(b0.Mpp, c.F, c.P, bc, lv);
        expectBitEqual(a, b);
        const zs = [...Array.from({ length: 41 }, (_, i) => -c.P.h - 0.05 + (c.P.h + 0.05) * i / 40), ...grid(c.P.L, 900)];
        expectBitEqual(zs.map(a.y), zs.map(b.y), "y");
        expectBitEqual(zs.map(a.th), zs.map(b.th), "th");
      });
    }
    it(`nodesOf — ${c.name}`, () => expectBitEqual(nodesOf(c.z, c.M, c.F, c.P), ref.eval("nodesOf")(c.z, c.M, c.F, c.P)));
  }

  it("yAbove both branches", () => {
    const P = CASES[0].P;
    for (const s of [0, 0.01, 0.035, 0.05, 0.3]) expect(Object.is(yAbove(s, 1e-3, 2e-3, 100, P), ref.eval("yAbove")(s, 1e-3, 2e-3, 100, P))).toBe(true);
  });

  it("pp helpers", () => {
    const pp = { b: [0, 0.2, 0.5, 0.9], c: [[1, 2, 3], [0.5, -1, 2, 4], [2, 0.1]] };
    for (const z of [-1, 0, 0.1, 0.2, 0.35, 0.5, 0.89, 0.9, 2]) {
      expect(ppPiece(pp, z)).toBe(ref.eval("ppPiece")(pp, z));
      expect(Object.is(ppEval(pp, z), ref.eval("ppEval")(pp, z))).toBe(true);
    }
    expectBitEqual(ppDeriv(pp), ref.eval("ppDeriv")(pp));
    expectBitEqual(ppScale(pp, -3.7), ref.eval("ppScale")(pp, -3.7));
    expectBitEqual(ppInteg(pp, 0.25), ref.eval("ppInteg")(pp, 0.25));
    expectBitEqual(ppInteg(pp), ref.eval("ppInteg")(pp));
    const X = [0, 0.1, 0.4, 0.9], Y = [3, -1, 2, 0];
    for (const x of [-0.5, 0, 0.05, 0.4, 0.7, 0.9, 1.5]) expect(Object.is(linInterp(X, Y, x), ref.eval("linInterp")(X, Y, x))).toBe(true);
  });

  it("solve / lsq", () => {
    const A = [[4, 1, 2], [1, 5, 3], [2, 3, 6]], b = [1, 2, 3];
    expectBitEqual(solve(A, b), ref.eval("solve")(A, b));
    const basis = [[1, 2, 3, 4], [1, 4, 9, 16]], y = [2, 3.9, 6.2, 8.1];
    expectBitEqual(lsq(basis, y), ref.eval("lsq")(basis, y));
    const sing = [[1, 2], [2, 4]];
    let r = "", n = "";
    try { ref.eval("solve")(sing, [1, 2]); } catch (e: any) { r = e.message; }
    try { solve(sing, [1, 2]); } catch (e: any) { n = e.message; }
    expect(r).toBe("ระบบสมการเอกฐาน (singular)");
    expect(n).toBe(r);
  });

  it("num / fmt / parseList", () => {
    const vals: unknown[] = [null, undefined, "", " 12 ", "abc", 0, -0, 5, "1e3"];
    for (const v of vals) expect(Object.is(num(v), ref.eval("num")(v))).toBe(true);
    for (const v of [NaN, 0, -0, 1e-4, 0.00123, 12345, -98765.4321, 3.14159, Infinity]) for (const d of [undefined, 0, 2, 4])
      expect(fmt(v, d)).toBe(ref.eval("fmt")(v, d));
    for (const s of ["1, 2;3 x", "", null, "0.1  0.2,,0.3", "-5;1e2"]) expectBitEqual(parseList(s), ref.eval("parseList")(s));
  });
});
