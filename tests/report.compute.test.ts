import { describe, expect, it } from "vitest";
import { driveApp } from "./helpers/app-harness";
import { expectBitEqual } from "./helpers/bit-equal";
import { OK_SCENARIOS, SCENARIOS } from "./fixtures/scenarios";
import { sig4Tex, sig4Text } from "../src/report/format";
import { computeReport } from "../src/report/compute";
import { collect } from "../src/analysis/collect";
import { runAnalysis } from "../src/analysis/run";
import { readForm } from "../src/ui/form";
import { COLORS } from "../src/ui/chart-theme";
import type { Method } from "../src/core/types";

describe("sig4 formatting", () => {
  it("sig4Text", () => {
    expect(sig4Text(-12.3456)).toBe("−12.35");
    expect(sig4Text(0.1)).toBe("0.1000");
    expect(sig4Text(43800)).toBe("4.380 × 10⁴");
    expect(sig4Text(0.00012346)).toBe("1.235 × 10⁻⁴");
    expect(sig4Text(-2.5e-7)).toBe("−2.500 × 10⁻⁷");
    expect(sig4Text(9999.6)).toBe("1.000 × 10⁴");
    expect(sig4Text(0)).toBe("0");
    expect(sig4Text(NaN)).toBe("–");
    expect(sig4Text(Infinity)).toBe("–");
  });
  it("sig4Tex", () => {
    expect(sig4Tex(-12.3456)).toBe("-12.35");
    expect(sig4Tex(43800)).toBe("4.380\\times10^{4}");
    expect(sig4Tex(0.00012346)).toBe("1.235\\times10^{-4}");
    expect(sig4Tex(0)).toBe("0");
    expect(sig4Tex(NaN)).toBe("\\text{--}");
  });
});

const METHODS: Method[] = ["poly", "lin", "cub"];

async function setup(name: string) {
  const s = SCENARIOS.find(x => x.name === name)!;
  const a = await driveApp(s);
  const S = a.app.mod.S;
  const C = collect(readForm(), S.sheet, S.gauges);
  const lastRow = (document.getElementById("lastRow") as HTMLInputElement).value;
  return { s, S, C, lastRow };
}

describe("computeReport", () => {
  for (const s of OK_SCENARIOS) {
    it(`each method equals runAnalysis — ${s.name}`, async () => {
      const { S, C, lastRow } = await setup(s.name);
      const d = computeReport(C, S.sheet, lastRow, s.bc, { fileName: S.fileName, sheetName: "Data" }, 0)!;
      expect(d).not.toBeNull();
      for (const m of METHODS) {
        const out = runAnalysis(C, S.sheet, lastRow, m, s.bc, COLORS);
        const mr = d.methods[m];
        if (out.stage === "done") { expect(mr.ok).toBe(true); if (mr.ok) expectBitEqual(mr.R, out.R, m); }
        else { expect(mr.ok).toBe(false); if (!mr.ok) expect(mr.error).toBe(out.text); }
      }
    });
  }

  it("gauge at z = 0: poly ok, lin/cub fail", async () => {
    const { S, C, lastRow, s } = await setup("poly-gauge-at-0");
    const d = computeReport(C, S.sheet, lastRow, s.bc, { fileName: S.fileName, sheetName: "Data" }, 0)!;
    expect(d.methods.poly.ok).toBe(true);
    expect(d.methods.lin.ok).toBe(false);
    expect(d.methods.cub.ok).toBe(false);
    if (!d.methods.lin.ok) expect(d.methods.lin.error).toContain("มี gauge ที่ z = 0");
    expect(d.rowChoices.length).toBe(4);
    expect(d.rowChoices[0].label).toMatch(/^F = -?\d+\.\d N \(row \d+\)$/);
  });

  it("row choice is clamped", async () => {
    const { S, C, lastRow, s } = await setup("poly-bc1");
    expect(computeReport(C, S.sheet, lastRow, s.bc, { fileName: "", sheetName: "" }, 3)!.row).toBe(3);
    expect(computeReport(C, S.sheet, lastRow, s.bc, { fileName: "", sheetName: "" }, 9)!.row).toBe(0);
  });

  it("input error returns null", async () => {
    const { S, C, lastRow, s } = await setup("err-no-F");
    expect(computeReport(C, S.sheet, lastRow, s.bc, { fileName: "", sheetName: "" }, 0)).toBeNull();
  });
});
