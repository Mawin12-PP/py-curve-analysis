import { describe, expect, it } from "vitest";
import { driveApp } from "./helpers/app-harness";
import { expectBitEqual } from "./helpers/bit-equal";
import { OK_SCENARIOS } from "./fixtures/scenarios";
import { collect } from "../src/analysis/collect";
import { runAnalysis, analyseRow } from "../src/analysis/run";
import { readForm } from "../src/ui/form";
import { COLORS } from "../src/ui/chart-theme";
import { solve } from "../src/core/linalg";
import { deflection } from "../src/core/deflection";
import { cubicSteps, deflectionSteps, linearSteps, lvInternal, polySteps, strainSteps } from "../src/report/steps";
import type { Method } from "../src/core/types";

const METHODS: Method[] = ["poly", "lin", "cub"];

describe("report steps equal core results bit-for-bit", () => {
  for (const s of OK_SCENARIOS) {
    it(s.name, async () => {
      const a = await driveApp(s);
      const S = a.app.mod.S;
      const C = collect(readForm(), S.sheet, S.gauges);
      const lastRow = (document.getElementById("lastRow") as HTMLInputElement).value;
      let checked = 0;
      for (const m of METHODS) {
        const out = runAnalysis(C, S.sheet, lastRow, m, s.bc, COLORS);
        if (out.stage !== "done" || !out.R.prof.length) continue;
        for (const pr of out.R.prof) {
          const fit = pr.A.fit, P = pr.A.P, r = pr.r;
          const st = strainSteps(r, C);
          expectBitEqual(st.M, analyseRow(r, C, m, s.bc).M, "M");
          expectBitEqual(st.z, pr.A.z, "z");
          if (m === "poly") {
            const ps = polySteps(st.z, st.M, r.F, P);
            expectBitEqual(ps.a, fit.coef, "coef");
            expect(Object.is(ps.R2, fit.R2)).toBe(true);
            expect(Object.is(ps.RMSE, fit.RMSE)).toBe(true);
            expectBitEqual(solve(ps.A, ps.b), ps.withML ? ps.a.slice(3, 5) : ps.a.slice(3, 6), "normal eq");
          } else if (m === "lin") {
            const ls = linearSteps(st.z, st.M, r.F, P);
            const sp = C.flipP ? -1 : 1;
            expectBitEqual(ls.nodes.map(n => n.V), fit.nodes!.Vn, "Vn");
            expectBitEqual(ls.nodes.map(n => sp === 1 ? n.p : -n.p), fit.nodes!.pn, "pn");
            expectBitEqual(ls.Z, fit.nodes!.Z, "Z");
          } else {
            const cs = cubicSteps(st.z, st.M, r.F, P);
            expect(Object.is(cs.Mk, fit.knot!.M)).toBe(true);
            expectBitEqual(cs.m, fit.m, "m");
            expectBitEqual(cs.coef, fit.Mpp.c, "coef");
            expectBitEqual(cs.Z, fit.nodes!.Z, "Z");
          }
          const lv = lvInternal(r, C);
          const ds = deflectionSteps(fit.Mpp, r.F, P, s.bc, lv);
          const d0 = deflection(fit.Mpp, r.F, P, s.bc, lv);
          expect(Object.is(ds.C1, d0.y0)).toBe(true);
          expect(Object.is(ds.C2, d0.th0)).toBe(true);
          const sy = C.flipY ? -1 : 1;
          expect(Object.is(sy === 1 ? ds.C1 : -ds.C1, pr.A.d.y0)).toBe(true);
          checked++;
        }
      }
      if (s.name !== "cub-no-targets") expect(checked).toBeGreaterThan(0);
    });
  }
});
