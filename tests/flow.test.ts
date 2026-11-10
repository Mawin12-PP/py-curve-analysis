import { beforeAll, describe, expect, it, vi } from "vitest";
import { loadRef, type RefHandle } from "./helpers/ref-harness";
import { driveApp } from "./helpers/app-harness";
import { expectBitEqual, ignoreStyle } from "./helpers/bit-equal";
import { driveDom } from "./helpers/drive";
import { ERR_SCENARIOS, OK_SCENARIOS, SCENARIOS } from "./fixtures/scenarios";

let ref: RefHandle;
beforeAll(async () => { ref = await loadRef(); });

const selectedTab = () => document.querySelector('[role="tab"][aria-selected="true"]')!.id;
const noMs = (s: string) => s.replace(/\(\d+ ms\)/, "(# ms)");
const fire = (el: Element, type: string) => el.dispatchEvent(new (el.ownerDocument.defaultView as any).Event(type, { bubbles: true }));

/** Put z = 0 on gauge column D and switch to B-spline linear from the results toolbar. */
function gaugeAtTopThenLinear(doc: Document) {
  const z = doc.querySelector('#gtable .gZ[data-j="3"]') as HTMLInputElement;
  z.value = "0"; fire(z, "change");
  (doc.querySelector('#segMethod button[data-v="lin"]') as HTMLElement).click();
}

describe("analyse flow", () => {
  it("successful run switches to the results tab", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    expect(selectedTab()).toBe("tab-results");
    expect(document.getElementById("panel-results")!.hidden).toBe(false);
    expect(["ok", "warn"]).toContain(a.status.kind);
  });

  it("failed run stays on the current tab and keeps previous results", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    const prev = a.app.mod.S.R;
    a.app.mod.tabs.showTab("params");
    const f = document.getElementById("fCol") as HTMLSelectElement;
    f.value = ""; fire(f, "change");
    document.getElementById("run")!.click();
    expect(selectedTab()).toBe("tab-params");
    expect(document.querySelector("#status .msg")!.classList.contains("err")).toBe(true);
    expect(document.querySelector("#status .msg")!.textContent).toContain("ยังไม่ได้เลือกคอลัมน์แรง F");
    expect(a.app.mod.S.R).toBe(prev);
  });

  it("toolbar rerun with a method error shows the error on the results tab (Review Focus 2)", async () => {
    const s = OK_SCENARIOS[0];
    const a = await driveApp(s);
    gaugeAtTopThenLinear(document);
    const r = ref.fresh();
    await driveDom(r.win, r.sinks, s, r.loadFile);
    gaugeAtTopThenLinear(r.win.document);
    expect(selectedTab()).toBe("tab-results");
    expect(document.getElementById("resBody")!.textContent).toBe(r.win.document.getElementById("resBody").textContent);
    expect(document.querySelector("#status .msg")!.textContent).toBe(r.win.document.querySelector("#status .msg").textContent);
    expect(a.app.mod.S.R).not.toBeNull();
  });

  it("charts are resized whenever the results tab is shown (Review Focus 1)", async () => {
    const a = await driveApp(OK_SCENARIOS[0]);
    const spy = vi.fn();
    a.app.mod.lib.Plotly.Plots.resize = spy;
    a.app.mod.tabs.showTab("input");
    a.app.mod.tabs.showTab("results");
    expect(spy).toHaveBeenCalledTimes(7);
    expect(spy.mock.calls.map(c => (c[0] as HTMLElement).id)).toEqual(["pM", "pV", "pP", "pY", "pPY", "pS", "pH"]);
  });

  it("error scenarios do not switch tabs", async () => {
    for (const s of ERR_SCENARIOS) {
      await driveApp(s);
      expect(selectedTab(), s.name).toBe("tab-input");
      expect(document.querySelector("#status .msg")!.classList.contains("err"), s.name).toBe(true);
    }
  });
});

describe("full parity with ref", () => {
  for (const s of SCENARIOS) {
    it(s.name, async () => {
      const r = await ref.drive(s);
      const a = await driveApp(s);
      expect(a.status.kind).toBe(r.status.kind);
      expect(noMs(a.status.text)).toBe(noMs(r.status.text));
      expect(a.csvNames).toEqual(r.csvNames);
      expect(a.csvProfile === r.csvProfile).toBe(true);
      expect(a.csvPy === r.csvPy).toBe(true);
      expect(a.storage).toEqual(r.storage);
      expect(a.tex.slice(0, r.tex.length)).toEqual(r.tex);   // report TeX follows the original #eqs TeX
      expect(a.tableText).toBe(r.tableText);
      expect(a.plotOrder).toEqual(r.plotOrder);
      for (const id of r.plotOrder) expectBitEqual(a.plots[id], r.plots[id], id, ignoreStyle);
      if (r.R === null) expect(a.R).toBeNull();
      else expectBitEqual(a.R, r.R, "R", ignoreStyle);
    });
  }
});
