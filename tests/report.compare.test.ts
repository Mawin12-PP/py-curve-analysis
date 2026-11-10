import { beforeEach, describe, expect, it } from "vitest";
import { driveApp } from "./helpers/app-harness";
import { expectBitEqual } from "./helpers/bit-equal";
import { OK_SCENARIOS, SCENARIOS } from "./fixtures/scenarios";
import { collect } from "../src/analysis/collect";
import { readForm } from "../src/ui/form";
import { lib } from "../src/ui/libs";
import { ppEval } from "../src/core/pp";
import { computeReport, type ReportData } from "../src/report/compute";
import { EqCounter } from "../src/report/eq";
import { compareBlocks } from "../src/report/compare";
import { figureSpecs } from "../src/report/figures";
import { sig4Text } from "../src/report/format";

let figs: any[] = [];
beforeEach(() => {
  figs = [];
  lib.katex = { renderToString: (s: string) => s };
  lib.Plotly = { toImage: async (fig: any, opts: any) => { figs.push({ fig, opts }); return "data:image/png;base64,AA=="; } };
});

async function data(name: string): Promise<ReportData> {
  const s = SCENARIOS.find(x => x.name === name)!;
  const a = await driveApp(s);
  const S = a.app.mod.S;
  const C = collect(readForm(), S.sheet, S.gauges);
  return computeReport(C, S.sheet, (document.getElementById("lastRow") as HTMLInputElement).value, s.bc,
    { fileName: S.fileName, sheetName: "Data" }, 0)!;
}

function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach(x => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach(x => strings(x, out));
  return out;
}

describe("section 7 comparison", () => {
  it("table M_max equals the results-table rule", async () => {
    const d = await data("cub-bc1");
    const root = document.createElement("div");
    for (const b of await compareBlocks(d, new EqCounter())) root.appendChild(b);
    const R = (d.methods.cub as any).R, pr = R.prof[0], L = d.C.L;
    let Mmax = 0; for (let i = 0; i <= 4000; i++) { const v = ppEval(pr.A.fit.Mpp, L * i / 4000); if (Math.abs(v) > Math.abs(Mmax)) Mmax = v; }
    const row = [...root.querySelectorAll("tr")].find(tr => tr.firstElementChild!.textContent === "Mmax")!;
    expect(row.children[4].textContent).toBe(sig4Text(Mmax));
    expect(root.querySelector("h2")!.textContent).toBe("7. ผลการเปรียบเทียบ 3 วิธี");
  });

  it("5 rows x 3 figures in method order", async () => {
    const specs = figureSpecs(await data("poly-bc2"));
    expect(specs.map(r => r[0].key)).toEqual(["M", "V", "p", "y", "py"]);
    for (const r of specs) expect(r.map(s => s.method)).toEqual(["poly", "lin", "cub"]);
  });

  it("the three panels of a row share the value-axis range", async () => {
    const specs = figureSpecs(await data("cub-bc1"));
    for (const row of specs) {
      const ranges = row.map(s => JSON.stringify((s.layout as any).xaxis.range));
      expect(new Set(ranges).size).toBe(1);
      expect(ranges[0]).not.toBe(undefined);
    }
  });

  it("figure data equals the results tab data", async () => {
    const d = await data("cub-bc3");
    const specs = figureSpecs(d);
    const R = (d.methods.cub as any).R;
    expectBitEqual((specs[0][2].data[0] as any).x, R.prof[0].M);
    expectBitEqual((specs[4][2].data[0] as any).y, R.pyPts.map((q: any) => q.a.p[0]));
  });

  for (const s of OK_SCENARIOS.slice(0, 12)) {
    it(`ascii only in figures — ${s.name} (Review Focus 3)`, async () => {
      const specs = figureSpecs(await data(s.name));
      const bad = specs.flat().flatMap(sp => strings([sp.data, sp.layout])).filter(x => !/^[\x20-\x7E]*$/.test(x));
      expect(bad).toEqual([]);
    });
  }

  it("failed methods show an error box instead of an image", async () => {
    const d = await data("poly-gauge-at-0");
    const root = document.createElement("div");
    for (const b of await compareBlocks(d, new EqCounter())) root.appendChild(b);
    const rows = [...root.querySelectorAll(".rpt-fig3")];
    expect(rows.length).toBe(7);                       // M, V, p, y rows + 3 stacked p–y figures
    for (const f of rows.slice(0, 4)) {
      expect(f.querySelectorAll("img").length).toBe(1);
      expect(f.querySelectorAll(".rpt-error").length).toBe(2);
      expect(f.querySelector("figcaption")!.textContent).toMatch(/^รูปที่ \d+ /);
    }
    const py = rows.slice(4);
    expect(py.reduce((n, f) => n + f.querySelectorAll("img.rpt-py").length, 0)).toBe(1);
    expect(py.reduce((n, f) => n + f.querySelectorAll(".rpt-error").length, 0)).toBe(2);
    expect(py.map(f => f.querySelectorAll("figcaption").length)).toEqual([0, 0, 1]);
    expect(py[2].querySelector("figcaption")!.textContent).toMatch(/^รูปที่ 5 /);
    expect(figs.length).toBe(5);
    expect(figs[4].opts).toEqual({ format: "png", width: 560, height: 270, scale: 3 });
    expect(figs[0].opts).toEqual({ format: "png", width: 400, height: 520, scale: 3 });
  });
});
