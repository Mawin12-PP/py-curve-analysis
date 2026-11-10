import { beforeAll, describe, expect, it } from "vitest";
import { loadRef, type RefHandle } from "./helpers/ref-harness";
import { expectBitEqual } from "./helpers/bit-equal";
import { formValuesOf } from "./helpers/form-values";
import { SCENARIOS } from "./fixtures/scenarios";
import { collect } from "../src/analysis/collect";
import { runAnalysis } from "../src/analysis/run";
import { profileCsv, pyCsv } from "../src/analysis/csv";
import type { SheetView } from "../src/sheet/workbook";

let ref: RefHandle;
beforeAll(async () => { ref = await loadRef(); });

const noMs = (s: string) => s.replace(/\(\d+ ms\)/, "(# ms)");

describe("analysis pipeline parity with ref", () => {
  for (const s of SCENARIOS) {
    it(s.name, async () => {
      const cap = await ref.drive(s);
      const w = cap.win;
      const sheet: SheetView = { aoa: w.eval("S.aoa"), r0: w.eval("S.r0"), c0: w.eval("S.c0"), ncol: w.eval("S.ncol") };
      const v = formValuesOf(w.document);
      const C = collect(v, sheet, w.eval("S.gauges"));
      const out = runAnalysis(C, sheet, (w.document.getElementById("lastRow") as HTMLInputElement).value, s.method, s.bc, w.eval("COLORS"));

      expect(out.kind).toBe(cap.status.kind);
      expect(noMs(out.text)).toBe(noMs(cap.status.text));
      if (out.stage === "method") expect(cap.resBodyText).toBe(out.methodErrors.join(""));
      if (cap.R === null) { expect(out.R).toBeNull(); return; }
      expect(out.R).not.toBeNull();
      const R = out.R!;
      expectBitEqual(R, cap.R, "R");

      const fileName = w.eval("S.fileName");
      const p = profileCsv(R, fileName), q = pyCsv(R, fileName);
      expect(p.text === cap.csvProfile).toBe(true);
      expect(q.text === cap.csvPy).toBe(true);
      expect([p.name, q.name]).toEqual(cap.csvNames);
    });
  }
});
