import { beforeAll, describe, expect, it } from "vitest";
import { driveApp } from "./helpers/app-harness";
import { loadRef, type RefHandle } from "./helpers/ref-harness";
import { OK_SCENARIOS, SCENARIOS } from "./fixtures/scenarios";
import { BC_NAME } from "../src/analysis/names";

let ref: RefHandle;
beforeAll(async () => { ref = await loadRef(); });

const fire = (el: Element, type: string) => el.dispatchEvent(new Event(type, { bubbles: true }));
const btn = (id: string) => document.getElementById(id) as HTMLButtonElement;
const h2s = () => [...document.querySelectorAll("#report h2")].map(h => h.textContent!);
const reportText = () => document.getElementById("report")!.textContent!;

describe("report panel", () => {
  it("report appears after analyse", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    expect(document.querySelectorAll("#report .rpt-page").length).toBeGreaterThanOrEqual(1);
    expect(btn("rptPdf").disabled).toBe(false);
    expect(btn("rptPrint").disabled).toBe(false);
    expect((document.getElementById("rptRow") as HTMLSelectElement).options.length).toBe(a.app.mod.S.R!.prof.length);
    expect(h2s().length).toBe(7);
    expect(document.getElementById("rptTitle")!.hidden).toBe(false);
    expect(a.app.sinks.images.length).toBe(15);
  });

  it("original #eqs TeX is unchanged and comes first", async () => {
    const s = OK_SCENARIOS.find(x => x.name === "lin-flipL-flipP-flipY")!;
    const r = await ref.drive(s);
    const a = await driveApp(s);
    expect(a.tex.length).toBeGreaterThan(r.tex.length);
    expect(a.tex.slice(0, r.tex.length)).toEqual(r.tex);
  });

  it("toolbar BC change and row change regenerate the report (Review Focus 2)", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    (document.querySelector('#segBC button[data-v="3"]') as HTMLElement).click();
    await a.app.mod.report.lastReport;
    expect(h2s()[5]).toBe(`6. การแอ่นตัวตาม ${BC_NAME[3]}`);
    const sel = document.getElementById("rptRow") as HTMLSelectElement;
    sel.selectedIndex = 2; fire(sel, "change");
    await a.app.mod.report.lastReport;
    expect(sel.selectedIndex).toBe(2);
    expect(reportText()).toContain(`แถว Excel ที่ ${a.app.mod.S.R!.prof[2].r.row} `);
  });

  it("method error from the results toolbar clears the report", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    const z = document.querySelector('#gtable .gZ[data-j="3"]') as HTMLInputElement;
    z.value = "0"; fire(z, "change");
    (document.querySelector('#segMethod button[data-v="lin"]') as HTMLElement).click();
    await a.app.mod.report.lastReport;
    expect(document.getElementById("report")!.children.length).toBe(0);
    expect(btn("rptPdf").disabled).toBe(true);
    expect(btn("rptPrint").disabled).toBe(true);
  });

  it("report uses inputs frozen at analysis time", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    const L = document.getElementById("L") as HTMLInputElement;
    L.value = "5"; fire(L, "change");                      // edited but not re-analysed
    const sel = document.getElementById("rptRow") as HTMLSelectElement;
    sel.selectedIndex = 1; fire(sel, "change");
    await a.app.mod.report.lastReport;
    expect(reportText()).toContain("0.9000");
    expect(reportText()).not.toContain("5.000");
  });

  it("scales pages on a narrow screen", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    const wrap = document.getElementById("report")!;
    Object.defineProperty(wrap, "clientWidth", { configurable: true, value: 343 });
    a.app.mod.report.fitReportToWidth();
    expect(Number(wrap.style.getPropertyValue("--rpt-scale")).toFixed(4)).toBe((343 / 794).toFixed(4));
    Object.defineProperty(wrap, "clientWidth", { configurable: true, value: 1200 });
    a.app.mod.report.fitReportToWidth();
    expect(wrap.style.getPropertyValue("--rpt-scale")).toBe("1");
  });

  it("no report before analysis and for input errors", async () => {
    await driveApp(SCENARIOS.find(x => x.name === "err-no-F")!);
    expect(document.getElementById("report")!.children.length).toBe(0);
    expect(btn("rptPdf").disabled).toBe(true);
  });
});
