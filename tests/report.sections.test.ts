import { beforeEach, describe, expect, it } from "vitest";
import { driveApp } from "./helpers/app-harness";
import { SCENARIOS } from "./fixtures/scenarios";
import { collect } from "../src/analysis/collect";
import { readForm } from "../src/ui/form";
import { lib } from "../src/ui/libs";
import { BC_NAME } from "../src/analysis/names";
import { computeReport, type ReportData } from "../src/report/compute";
import { EqCounter } from "../src/report/eq";
import { sectionBlocks } from "../src/report/sections";
import { sig4Text } from "../src/report/format";

let tex: string[] = [];
beforeEach(() => {
  tex = [];
  lib.katex = { renderToString: (s: string) => { tex.push(s); return `<span class="k">${s.replace(/[<>&]/g, "")}</span>`; } };
});

async function report(name: string, row = 0): Promise<{ d: ReportData; root: HTMLElement }> {
  const s = SCENARIOS.find(x => x.name === name)!;
  const a = await driveApp(s);
  const S = a.app.mod.S;
  const C = collect(readForm(), S.sheet, S.gauges);
  const d = computeReport(C, S.sheet, (document.getElementById("lastRow") as HTMLInputElement).value, s.bc,
    { fileName: S.fileName, sheetName: "Data", section: "ท่อกลม" }, row)!;
  tex = [];
  const root = document.createElement("div");
  for (const b of sectionBlocks(d, new EqCounter())) root.appendChild(b);
  return { d, root };
}

const h2s = (root: HTMLElement) => [...root.querySelectorAll("h2")].map(h => h.textContent);

describe("report sections 1–6", () => {
  it("headings", async () => {
    const { root, d } = await report("cub-bc2-h-above-e");
    expect(h2s(root)).toEqual([
      "1. ข้อมูลทั่วไปและพารามิเตอร์",
      "2. ข้อมูลแถวตัวอย่างและการแปลง strain เป็นโมเมนต์",
      "3. วิธีที่ 1: Polynomial degree 5",
      "4. วิธีที่ 2: B-spline linear",
      "5. วิธีที่ 3: Cubic spline",
      `6. การแอ่นตัวตาม ${BC_NAME[d.bc]}`,
    ]);
    expect([...root.querySelectorAll("h2")].map(h => (h as HTMLElement).dataset.break ?? "")).toEqual(["", "before", "before", "before", "before", "before"]);
    expect(root.querySelector("h1")!.textContent).toBe("รายงานการวิเคราะห์ p–y curve จากผลการวัด strain gauge");
  });

  it("equation numbers are sequential", async () => {
    const { root } = await report("poly-bc1");
    const nos = [...root.querySelectorAll(".rpt-eqrow > .rpt-eqno")].map(e => e.textContent);
    expect(nos.length).toBeGreaterThan(20);
    expect(nos).toEqual(nos.map((_, i) => `(${i + 1})`));
    expect(root.querySelectorAll(".rpt-eqrow > .rpt-eqbody").length).toBe(nos.length);
  });

  it("table captions are numbered", async () => {
    const { root } = await report("poly-bc1");
    const caps = [...root.querySelectorAll(".rpt-cap")].map(c => c.textContent!);
    caps.forEach((c, i) => expect(c.startsWith(`ตารางที่ ${i + 1} `)).toBe(true));
  });

  it("numbers use 4 significant digits", async () => {
    const { root, d } = await report("poly-bc1");
    const R = (d.methods.poly as any).R;
    const a3 = R.prof[d.row].A.fit.coef[3];
    const cells = [...root.querySelectorAll("td")].map(td => td.textContent);
    const i = cells.indexOf("a3");
    expect(i).toBeGreaterThanOrEqual(0);
    expect(cells[i + 1]).toBe(sig4Text(a3));
  });

  it("worked row follows the choice", async () => {
    const { root, d } = await report("poly-bc1", 2);
    const R = (d.methods.poly as any).R;
    expect(root.textContent).toContain(`แถว Excel ที่ ${R.prof[2].r.row} `);
  });

  it("failed methods show the program's error (Review Focus 1)", async () => {
    const { root, d } = await report("poly-gauge-at-0");
    const errs = [...root.querySelectorAll(".rpt-error")].map(e => e.textContent);
    const linErr = (d.methods.lin as any).error, cubErr = (d.methods.cub as any).error;
    expect(errs.filter(e => e === linErr).length).toBeGreaterThanOrEqual(2);  // section 4 + 6
    expect(errs.filter(e => e === cubErr).length).toBeGreaterThanOrEqual(2);  // section 5 + 6
    const sec3 = [...root.children].slice([...root.children].findIndex(c => c.textContent === "3. วิธีที่ 1: Polynomial degree 5"),
      [...root.children].findIndex(c => c.textContent === "4. วิธีที่ 2: B-spline linear"));
    expect(sec3.some(c => c.classList.contains("rpt-error"))).toBe(false);
  });

  it("substituted factors are always parenthesised", async () => {
    await report("poly-bc1");
    const a0 = tex.find(t => t.startsWith("a_0=-Fe="))!;
    expect(a0).toMatch(/^a_0=-Fe=-\\left\([^)]+\\right\)\\left\([^)]+\\right\)=/);
  });

  it("no author field", async () => {
    const { root } = await report("poly-bc1");
    expect(root.textContent).not.toContain("ผู้จัดทำ");
  });

  it("every report formula passes KaTeX strict mode (no unsupported characters)", async () => {
    const katex = (await import("katex")).default;
    for (const name of ["poly-bc1", "lin-flipL-flipP-flipY", "cub-bc2-h-above-e", "poly-gauge-at-0"]) {
      await report(name);
      for (const t of tex) expect(() => katex.renderToString(t, { strict: "error", throwOnError: true }), t).not.toThrow();
    }
  });

  it("renders with real KaTeX without errors", async () => {
    const katex = (await import("katex")).default;
    lib.katex = katex;
    const { root } = await report("lin-flipL-flipP-flipY");
    expect(root.querySelectorAll(".katex-error").length).toBe(0);
    expect(root.querySelectorAll(".katex-display").length).toBeGreaterThan(20);
  });
});
